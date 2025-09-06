import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Box, ComboboxItem, Flex, NumberInput, Select } from '@mantine/core';

import { Screen, ScreenType, TerminalMode, useTerminals } from '~/hooks/terminals';

import classes from './TerminalPage.module.scss';

const toMode = (m: string): TerminalMode => TerminalMode[m as keyof typeof TerminalMode] ?? TerminalMode.UNFINISHED;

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

  const setModeManual = useCallback(
    (_value: string | null, option: ComboboxItem) => {
      setMode(+option.value as TerminalMode);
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

  const { data: levels = [] } = useTerminals();

  const level = levels?.find((l) => l.levelNumber === Number(levelNumber));
  const terminal = level?.terminals.find((t) => t.terminalNumber === Number(terminalNumber));
  const terminalMode =
    mode === TerminalMode.FAILURE
      ? terminal?.failure
      : mode === TerminalMode.FINISHED
        ? terminal?.finished
        : terminal?.unfinished;

  const screen: Screen | undefined = terminalMode?.screens.find((_, i) => i === Number(screenIndex));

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
        <div className={classes.content}>
          <div>
            <Flex gap="xs" direction="column">
              <div className={classes.infoContainer} dangerouslySetInnerHTML={{ __html: screen.text ?? '' }} />
            </Flex>
          </div>
        </div>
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
        <div className={classes.content}>
          <div>
            <Flex gap="xs" direction="row">
              <div className={classes.imageContainer}>{image}</div>
              <div className={classes.infoContainer} dangerouslySetInnerHTML={{ __html: screen.text ?? '' }} />
            </Flex>
          </div>
        </div>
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
        <Select
          label="Mode"
          value={mode.toString()}
          onChange={setModeManual}
          data-test-id="mode-select"
          data={modes}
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
    </>
  );
};
