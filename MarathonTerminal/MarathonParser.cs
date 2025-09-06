
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace MarathonTerminal;

public enum ScreenType
{
    LOGON,
    LOGOFF,
    INFORMATION,
    PICT,
    UNKNOWN
}

public sealed class Screen
{
    public ScreenType Type { get; set; } = ScreenType.UNKNOWN;


    public int? Image { get; set; }


    public string? Text { get; set; }
}

public sealed class TerminalState
{

    public List<Screen> Screens { get; set; } = [];
    public int? Teleport { get; set; }
}

public sealed class Terminal
{

    public int TerminalNumber { get; set; }


    public TerminalState? Unfinished { get; set; }


    public TerminalState? Finished { get; set; }


    public TerminalState? Failure { get; set; }
}

public sealed class Level
{
    public int LevelNumber { get; set; }
    public List<Terminal> Terminals { get; set; } = [];
}

public static class MarathonParser
{
    private static readonly Regex TerminalHeader = new Regex(@"^#\s*TERMINAL\s+(\d+)\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex TerminalEnd = new Regex(@"^#\s*ENDTERMINAL\s+(\d+)\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex SectionUnfinished = new Regex(@"^#\s*UNFINISHED\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex SectionFinished = new Regex(@"^#\s*FINISHED\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex SectionFailure = new Regex(@"^#\s*FAILURE\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex TagWithImage = new Regex(@"^#\s*(LOGON|LOGOFF|PICT)\s+(\d+)\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex TagInfo = new Regex(@"^#\s*INFORMATION\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex TagInterlevelTeleport = new Regex(@"^#\s*INTERLEVEL\s+TELEPORT(?:\s+(\d+))?\s*$", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public static List<Terminal> Parse(string input)
    {
        var result = new List<Terminal>();
        var lines = SplitLinesPreserve(input);

        Terminal? currentTerminal = null;
        TerminalState? currentState = null;

        Screen? currentScreen = null;
        var textBuffer = new StringBuilder();

        void FlushScreen()
        {
            if (currentScreen != null)
            {
                var raw = textBuffer.Length > 0 ? textBuffer.ToString().TrimEnd('\r', '\n') : null;
                currentScreen.Text = raw != null ? ConvertMarkupToHtml(raw) : null;
                if (currentState != null)
                {
                    currentState.Screens.Add(currentScreen);
                }
            }
            currentScreen = null;
            textBuffer.Clear();
        }

        foreach (var rawLine in lines)
        {
            var line = rawLine;
            var tagView = rawLine.Trim();

            if (tagView == ";")
            {
                continue;
            }

            var mStart = TerminalHeader.Match(tagView);
            if (mStart.Success)
            {
                FlushScreen();
                currentTerminal = new Terminal
                {
                    TerminalNumber = int.Parse(mStart.Groups[1].Value),
                    Unfinished = null,
                    Finished = null,
                    Failure = null
                };
                result.Add(currentTerminal);
                currentState = null;
                continue;
            }

            if (currentTerminal == null)
            {
                continue;
            }

            var mEnd = TerminalEnd.Match(tagView);
            if (mEnd.Success)
            {
                FlushScreen();
                currentTerminal = null;
                currentState = null;
                continue;
            }

            if (SectionUnfinished.IsMatch(tagView))
            {
                FlushScreen();
                currentState = currentTerminal.Unfinished ?? new TerminalState();
                currentTerminal.Unfinished ??= currentState;
                continue;
            }

            if (SectionFinished.IsMatch(tagView))
            {
                FlushScreen();
                currentState = currentTerminal.Finished ?? new TerminalState();
                currentTerminal.Finished ??= currentState;
                continue;
            }

            if (SectionFailure.IsMatch(tagView))
            {
                FlushScreen();
                currentState = currentTerminal.Failure ?? new TerminalState();
                currentTerminal.Failure ??= currentState;
                continue;
            }

            if (currentState == null)
            {
                continue;
            }

            var mTagImg = TagWithImage.Match(tagView);
            if (mTagImg.Success)
            {
                FlushScreen();
                var kind = mTagImg.Groups[1].Value.ToUpperInvariant();
                var screenType = Enum.Parse<ScreenType>(kind);
                var img = int.Parse(mTagImg.Groups[2].Value);
                currentScreen = new Screen
                {
                    Type = screenType,
                    Image = img
                };
                continue;
            }

            if (TagInfo.IsMatch(tagView))
            {
                FlushScreen();
                currentScreen = new Screen
                {
                    Type = ScreenType.INFORMATION
                };
                continue;
            }

            var mTeleport = TagInterlevelTeleport.Match(tagView);
            if (mTeleport.Success)
            {
                var param = mTeleport.Groups[1].Success ? mTeleport.Groups[1].Value : string.Empty;
                currentState.Teleport = param != null ? int.Parse(param) : null;
                continue;
            }

            if (currentScreen == null)
            {
                currentScreen = new Screen
                {
                    Type = ScreenType.INFORMATION
                };
            }

            if (textBuffer.Length > 0)
            {
                textBuffer.Append('\n');
            }
            textBuffer.Append(line);
        }

        if (currentScreen != null)
        {
            FlushScreen();
        }

        return result;
    }

    private static IEnumerable<string> SplitLinesPreserve(string input)
    {
        using var reader = new StringReader(input ?? string.Empty);
        string? line;
        while ((line = reader.ReadLine()) != null)
        {
            yield return line;
        }
    }

    /// <summary>
    /// Converts Marathon inline markup to HTML.
    /// Rules:
    ///   $B ... $b -> <strong>...</strong>
    ///   $I ... $i -> <em>...</em>
    ///   $U ... $u -> <u>...</u>
    /// - Escapes &, <, > in the source text.
    /// - Preserves newlines as &lt;br/&gt; so it renders like a terminal.
    /// - Tolerates mismatched/dangling markers and auto-closes at the end.
    /// </summary>
    public static string ConvertMarkupToHtml(string source)
    {
        var transformed = source
            .Replace("<", "&lt;")
            .Replace(">", "&gt;")
            .Replace(">", "&amp;")
            .Replace("$B", "<b>")
            .Replace("$b", "</b>")
            .Replace("$I", "<i>")
            .Replace("$i", "</i>")
            .Replace("$U", "<u>")
            .Replace("$u", "</u>")
            .Replace("\n", "<br />");

        return transformed;
    }
}