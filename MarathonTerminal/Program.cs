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

public static class Program
{
    public static async Task<int> Main(string[] args)
    {
        try
        {
            var cts = new CancellationTokenSource();
            var cancellationToken = cts.Token;

            string text;

            var path = @"C:\Projects\Test\MarathonTerminal\MarathonTerminal\Split Map Folder";

            var terminalFilePaths = new Dictionary<int, string>();

            var levelNumberRegex = new Regex(@"^(\d+)", RegexOptions.Compiled);

            var levels = new List<Level>();

            foreach (var dir in Directory.EnumerateDirectories(path))
            {
                var dirName = Path.GetFileName(dir);
                var match = levelNumberRegex.Match(dirName);
                if (match.Success && int.TryParse(match.Groups[1].Value, out var levelNumber))
                {
                    var termFile = Directory.EnumerateFiles(dir, "*.term.txt", SearchOption.TopDirectoryOnly).FirstOrDefault();
                    if (termFile != null)
                    {
                        terminalFilePaths.Add(levelNumber, termFile);
                    }
                }
            }

            foreach (var (levelNumber, filePath) in terminalFilePaths)
            {
                using var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.Read);
                using var reader = new StreamReader(fs, Encoding.UTF8, detectEncodingFromByteOrderMarks: true);
                text = await reader.ReadToEndAsync(cancellationToken);


                var terminals = MarathonParser.Parse(text);

                levels.Add(new Level
                {
                    LevelNumber = levelNumber,
                    Terminals = terminals
                });
            }

            var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
            {
                WriteIndented = true,
                DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
            };

            var json = JsonSerializer.Serialize(levels, options);

            //await File.WriteAllTextAsync($@"C:\Projects\Test\MarathonTerminal\client\public\terminals.json", json, Encoding.UTF8, cancellationToken);
            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"Error: {ex.Message}");
            return 1;
        }
    }
}
