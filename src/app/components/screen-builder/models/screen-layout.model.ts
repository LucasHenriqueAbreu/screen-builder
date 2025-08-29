import { Type } from '@angular/core';

export interface AvailableComponent {
  pageKey: string;
  component: Type<any>;
  displayName: string;
}

export interface PositionedComponent {
  pageKey: string;
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
}
