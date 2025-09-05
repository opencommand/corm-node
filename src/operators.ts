/**
 * Enumeration of pipeline operators
 */
export enum Operator {
  PIPE = '|',
  AND = '&',
  SEMICOLON = ';',
  AND_AND = '&&',
  OR_OR = '||'
}

/**
 * String representation of operators
 */
export const OPERATOR_STRINGS = {
  [Operator.PIPE]: '|',
  [Operator.AND]: '&',
  [Operator.SEMICOLON]: ';',
  [Operator.AND_AND]: '&&',
  [Operator.OR_OR]: '||'
} as const;
