import { useQuery } from "@tanstack/react-query";

export const useTerminals = () => {
  return useQuery({
    queryKey: ['terminals'],
    queryFn: async ({ signal }): Promise<Level[]> => {
      const response = await fetch('/terminals.json', { signal });
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json() as Promise<Level[]>;
    }
  });
};

export enum ScreenType
{
    LOGON,
    LOGOFF,
    INFORMATION,
    PICT,
    UNKNOWN
}

export interface Screen
{
    type: ScreenType;
    image?: number;
    text?: string;
}

export interface TerminalState
{
    screens: Screen[];
    teleport?: number;
}

export interface Terminal
{

    terminalNumber: number;

    unfinished?: TerminalState;

    finished?: TerminalState;

    failure?: TerminalState;
}

export interface Level
{
    levelNumber: number;
    terminals: Terminal[];
}

export enum TerminalMode{
    UNFINISHED,
    FINISHED,
    FAILURE
}