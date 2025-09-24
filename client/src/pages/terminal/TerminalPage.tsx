import { Fragment, useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Box, Button, ComboboxItem, Flex, NumberInput, Select } from '@mantine/core';

import { Level, Screen, ScreenType, Terminal, TerminalMode, levels } from '~/hooks/levels';

import classes from './TerminalPage.module.scss';

const toMode = (m: string | number): TerminalMode =>
  TerminalMode[m as keyof typeof TerminalMode] ?? TerminalMode.UNFINISHED;

const getTerminalForMode = (terminal: Terminal | undefined, mode: TerminalMode) => {
  if (!terminal) return undefined;
  return mode === TerminalMode.FAILURE
    ? terminal?.failure
    : mode === TerminalMode.FINISHED
      ? terminal?.finished
      : terminal?.unfinished;
};

const getLevel = (levelNumber: number) => levels.find((l) => l.levelNumber === Number(levelNumber));
const getTerminal = (level: Level | undefined, terminalNumber: number) =>
  level?.terminals.find((t) => t.terminalNumber === terminalNumber);

export const TerminalPage = () => {
  const navigate = useNavigate();
  // const {
  //   level: levelNumber,
  //   terminal: terminalNumber,
  //   mode,
  //   screen: screenNumber,
  // } = useParams<{ level: string; terminal: string; mode: string; screen: string }>();

  const [levelNumber, setLevelNumber] = useState(0);
  const [terminalNumber, setTerminalNumber] = useState(0);
  const [mode, setMode] = useState(TerminalMode.UNFINISHED);
  const [screenIndex, setScreenIndex] = useState(0);

  const modes = [
    { value: TerminalMode.UNFINISHED.toString(), label: 'UNFINISHED' },
    { value: TerminalMode.FINISHED.toString(), label: 'FINISHED' },
    { value: TerminalMode.FAILURE.toString(), label: 'FAILURE' },
  ];

  const setLevelNumberManual = useCallback(
    (value: string | number) => {
      setLevelNumber(+value);
      setTerminalNumber(0);
      setMode(TerminalMode.UNFINISHED);
      setScreenIndex(0);
    },
    [setLevelNumber],
  );

  const setTerminalNumberManual = useCallback(
    (value: string | number) => {
      setTerminalNumber(+value);
      setMode(TerminalMode.UNFINISHED);
      setScreenIndex(0);
    },
    [setTerminalNumber],
  );

  const setModeNumberManual = useCallback(
    (value: string | number) => {
      setMode(+value);
      setScreenIndex(0);
    },
    [setTerminalNumber],
  );

  const setModeManual = useCallback(
    (_value: string | null, option: ComboboxItem) => {
      setMode(toMode(+option.value));
      setScreenIndex(0);
    },
    [setMode],
  );

  const setScreenIndexManual = useCallback(
    (value: string | number) => {
      setScreenIndex(+value);
    },
    [setScreenIndex],
  );

  const level = getLevel(levelNumber);
  const terminal = getTerminal(level, terminalNumber);
  const terminalMode = getTerminalForMode(terminal, mode);

  const availableModes = modes.filter((m) => {
    return (
      (!!terminal?.failure && m.value === TerminalMode.FAILURE.toString()) ||
      (!!terminal?.finished && m.value === TerminalMode.FINISHED.toString()) ||
      (!!terminal?.unfinished && m.value === TerminalMode.UNFINISHED.toString())
    );
  });

  const screen: Screen | undefined = terminalMode?.screens.find((_, i) => i === Number(screenIndex));

  const prev = useCallback(() => {
    if (!level || !terminal || !terminalMode) return;
    if (screenIndex > 0) {
      setScreenIndex(screenIndex - 1);
      return;
    }
    const currentModeIndex = availableModes.findIndex((m) => +m.value === mode);
    if (currentModeIndex > 0) {
      const mode = +availableModes[currentModeIndex - 1].value as TerminalMode;
      setMode(mode);
      setScreenIndex(getTerminalForMode(terminal, mode)?.screens.length! - 1);
      return;
    }
    if (terminalNumber > 0) {
      const t = terminalNumber - 1;
      setTerminalNumber(t);
      const term = getTerminal(level, t);
      const mode = term?.failure
        ? TerminalMode.FAILURE
        : term?.finished
          ? TerminalMode.FINISHED
          : TerminalMode.UNFINISHED;
      setMode(mode);
      setScreenIndex(getTerminalForMode(term, mode)?.screens.length! - 1);
      return;
    }
    if (levelNumber > 0) {
      const l = levelNumber - 1;
      setLevelNumber(l);
      const lv = getLevel(l);
      const t = lv?.terminals?.reduce((max, t) => (t.terminalNumber > max ? t.terminalNumber : max), 0) ?? 0;
      setTerminalNumber(t);
      const term = getTerminal(lv, t);
      const mode = term?.failure
        ? TerminalMode.FAILURE
        : term?.finished
          ? TerminalMode.FINISHED
          : TerminalMode.UNFINISHED;
      setMode(mode);
      setScreenIndex(getTerminalForMode(term, mode)?.screens.length! - 1);
      return;
    }
  }, [screenIndex, levels]);

  const next = useCallback(() => {
    if (!level || !terminal || !terminalMode) return;
    if (screenIndex < terminalMode.screens.length - 1) {
      setScreenIndex(screenIndex + 1);
      return;
    }
    if (availableModes.length > 1) {
      const currentModeIndex = availableModes.findIndex((m) => +m.value === mode);
      if (currentModeIndex >= 0 && currentModeIndex < availableModes.length - 1) {
        setMode(+availableModes[currentModeIndex + 1].value as TerminalMode);
        setScreenIndex(0);
        return;
      }
    }
    if (terminalNumber < (level?.terminals.length ?? 0) - 1) {
      setTerminalNumber(terminalNumber + 1);
      setMode(TerminalMode.UNFINISHED);
      setScreenIndex(0);
      return;
    }
    if (levelNumber < 26) {
      setLevelNumber(levelNumber + 1);
      setTerminalNumber(0);
      setMode(TerminalMode.UNFINISHED);
      setScreenIndex(0);
      return;
    }
  }, [screenIndex, levels]);

  const image = <>{screen?.image ? <img className={classes.image} src={`/PICT/0${screen.image}.bmp`} /> : null}</>;

  const logonScreen = (screen: Screen) => {
    return (
      <>
        <div className={classes.top}>
          <Flex>
            <Box>Opening Connection to ß.4.5-23</Box>
            <Box ml="auto">1232 08.25.2337</Box>
          </Flex>
        </div>
        <Flex className={classes.content} direction="column" align="center" justify="center">
          <div>{image}</div>
          <div dangerouslySetInnerHTML={{ __html: screen.text ?? '' }} />
        </Flex>
        <div className={classes.bottom}>
          <Flex>
            <Box>CAS.qterm//CyberAcme Systems, Inc.</Box>
            <Box ml="auto">&lt;931.461.60231.14.vt920&gt;</Box>
          </Flex>
        </div>
      </>
    );
  };

  const logoffScreen = (screen: Screen) => {
    return (
      <>
        <div className={classes.top}>
          <Flex>
            <Box>Disconnecting...</Box>
            <Box ml="auto">1232 08.25.2337</Box>
          </Flex>
        </div>
        <Flex className={classes.content} direction="column" align="center" justify="center">
          <div>{image}</div>
          <div dangerouslySetInnerHTML={{ __html: screen.text ?? '' }} />
        </Flex>
        <div className={classes.bottom}>
          <Flex>
            <Box>CAS.qterm//CyberAcme Systems, Inc.</Box>
            <Box ml="auto">&lt;931.461.60231.14.vt920&gt;</Box>
          </Flex>
        </div>
      </>
    );
  };

  const infoScreen = (screen: Screen) => {
    return (
      <>
        <div className={classes.top}>
          <Flex>
            <Box>UESCTerm 802.11 (remote override)</Box>
            <Box ml="auto">1232 08.25.2337</Box>
          </Flex>
        </div>
        <Flex className={classes.content} gap="xs" direction="column">
          <div className={classes.infoContainer} dangerouslySetInnerHTML={{ __html: screen.text ?? '' }} />
        </Flex>
        <div className={classes.bottom}>
          <Flex>
            <Box>PgUp/PgDn/Arrows to Scroll</Box>
            <Box ml="auto">Return/Enter to Acknowledge</Box>
          </Flex>
        </div>
      </>
    );
  };

  const picScreen = (screen: Screen) => {
    return (
      <>
        <div className={classes.top}>
          <Flex>
            <Box>UESCTerm 802.11 (remote override)</Box>
            <Box ml="auto">1232 08.25.2337</Box>
          </Flex>
        </div>
        <Flex className={classes.content} gap="xs" direction="row">
          <div className={classes.imageContainer}>{image}</div>
          <div className={classes.infoContainer} dangerouslySetInnerHTML={{ __html: screen.text ?? '' }} />
        </Flex>
        <div className={classes.bottom}>
          <Flex>
            <Box>PgUp/PgDn/Arrows to Scroll</Box>
            <Box ml="auto">Return/Enter to Acknowledge</Box>
          </Flex>
        </div>
      </>
    );
  };

  return (
    <>
      <Flex className={classes.terminal} data-test-id="terminal-screen" direction="column">
        {screen?.type === ScreenType.LOGON && logonScreen(screen)}
        {screen?.type === ScreenType.LOGOFF && logoffScreen(screen)}
        {screen?.type === ScreenType.INFORMATION && infoScreen(screen)}
        {screen?.type === ScreenType.PICT && picScreen(screen)}
      </Flex>
      <div className={classes.controls}>
        <Flex my="md" gap="xs">
          <NumberInput
            step={1}
            min={0}
            label="Level"
            max={26}
            value={levelNumber}
            onChange={setLevelNumberManual}
            data-test-id="level-number"
          />
          <NumberInput
            step={1}
            min={0}
            label="Terminal"
            max={level?.terminals.length ? level?.terminals.length - 1 : 0}
            value={terminalNumber}
            onChange={setTerminalNumberManual}
            data-test-id="terminal-number"
          />
          <NumberInput
            step={1}
            min={0}
            label="Mode"
            max={2}
            value={mode}
            onChange={setModeNumberManual}
            data-test-id="mode-number"
          />
          <Select
            label="Mode"
            value={mode.toString()}
            onChange={setModeManual}
            data-test-id="mode-select"
            data={availableModes}
          ></Select>
          <NumberInput
            step={1}
            min={0}
            label="Screen"
            max={terminalMode?.screens.length ? terminalMode?.screens.length - 1 : 0}
            value={screenIndex}
            onChange={setScreenIndexManual}
            data-test-id="screen-number"
          />
        </Flex>
        <Flex gap="xs">
          <Button variant="subtle" onClick={prev}>
            Prev
          </Button>{' '}
          <Button variant="subtle" onClick={next}>
            Next
          </Button>
        </Flex>
        {/* <pre>
          {levels.map((l) => (
            <Fragment key={l.levelNumber}>
              {l.terminals.map((t) => (
                <div key={t.terminalNumber}>
                  TerminalManager.Get().definitions.Push(new("TerminalDefinition").Init({l.levelNumber}, {t.terminalNumber}, {t.unfinished?.screens.length ?? 0}, {t.unfinished?.teleport ?? 0}, {t.finished?.screens.length ?? 0}, {t.finished?.teleport ?? 0}, {t.failure?.screens.length ?? 0}, {t.failure?.teleport ?? 0}));
                </div>
              ))}
            </Fragment>
          ))}
        </pre> */}
      </div>
    </>
  );
};
