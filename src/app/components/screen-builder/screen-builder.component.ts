import { DragDropModule, CdkDragEnd } from '@angular/cdk/drag-drop';
import { Component, input, signal, computed } from '@angular/core';
import {
  AvailableComponent,
  PositionedComponent,
} from './models/screen-layout.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-screen-builder',
  standalone: true,
  imports: [DragDropModule, FormsModule, CommonModule],
  templateUrl: './screen-builder.component.html',
  styleUrls: ['./screen-builder.component.css'],
})
export class ScreenBuilderComponent {
  public readonly components = input.required<AvailableComponent[]>();
  public readonly layout = signal<PositionedComponent[]>([]);

  public gridCols = signal(6);
  public gridRows = signal(6);
  public gap = signal(10);

  public readonly rowsArray = computed(() =>
    Array.from({ length: this.gridRows() }, (_, i) => i)
  );

  public readonly colsArray = computed(() =>
    Array.from({ length: this.gridCols() }, (_, i) => i)
  );

  public readonly editingCell = signal<{ row: number; col: number } | null>(
    null
  );

  public startCellSelection(row: number, col: number) {
    this.editingCell.set({ row, col });
  }

  public isCellOccupied(row: number, col: number): boolean {
    return this.layout().some((comp) => {
      const colEnd = comp.col + comp.colSpan;
      const rowEnd = comp.row + comp.rowSpan;
      return row >= comp.row && row < rowEnd && col >= comp.col && col < colEnd;
    });
  }

  private canPlaceComponentAt(
    row: number,
    col: number,
    rowSpan: number,
    colSpan: number
  ): boolean {
    for (let r = row; r < row + rowSpan; r++) {
      for (let c = col; c < col + colSpan; c++) {
        if (this.isCellOccupied(r, c)) {
          return false;
        }
      }
    }
    return true;
  }

  public confirmAddComponent(key: string) {
    const cell = this.editingCell();
    if (!cell || !key) return;

    const defaultRowSpan = 1;
    const defaultColSpan = 1;

    if (
      !this.canPlaceComponentAt(
        cell.row,
        cell.col,
        defaultRowSpan,
        defaultColSpan
      )
    ) {
      console.warn('Espaço já ocupado!');
      return;
    }

    this.layout.update((prev) => [
      ...prev,
      {
        pageKey: key,
        row: cell.row,
        col: cell.col,
        rowSpan: defaultRowSpan,
        colSpan: defaultColSpan,
      },
    ]);

    this.editingCell.set(null);
  }

  removeComponentAt(row: number, col: number) {
    this.layout.update((prev) =>
      prev.filter((c) => !(c.row === row && c.col === col))
    );
  }

  public readonly componentMatrix = computed(() => {
    const matrix: (PositionedComponent | null)[][] = [];
    for (let row = 0; row < this.gridRows(); row++) {
      const rowArray: (PositionedComponent | null)[] = [];
      for (let col = 0; col < this.gridCols(); col++) {
        const found =
          this.layout().find((c) => c.row === row && c.col === col) || null;
        rowArray.push(found);
      }
      matrix.push(rowArray);
    }
    return matrix;
  });

  saveLayout(): void {
    console.log(this.layout());
  }

  resizeComponent(
    comp: PositionedComponent,
    dimension: 'rowSpan' | 'colSpan',
    value: string | number
  ): void {
    const intValue = Math.max(1, parseInt(value as string, 10));
    const max =
      dimension === 'colSpan'
        ? this.gridCols() - comp.col
        : this.gridRows() - comp.row;

    const adjustedValue = Math.min(intValue, max);

    this.layout.update((prev) =>
      prev.map((c) => {
        if (c.row === comp.row && c.col === comp.col) {
          return { ...c, [dimension]: adjustedValue };
        }
        return c;
      })
    );
  }

  public onDragEnd(event: CdkDragEnd, comp: PositionedComponent): void {
    const gridElement = document.querySelector('.grid') as HTMLElement;
    if (!gridElement) return;

    const rect = gridElement.getBoundingClientRect();
    const cellWidth = rect.width / this.gridCols();
    const cellHeight = rect.height / this.gridRows();

    const offset = event.source.getFreeDragPosition();
    const estimatedCol = Math.round(
      (comp.col * cellWidth + offset.x) / cellWidth
    );
    const estimatedRow = Math.round(
      (comp.row * cellHeight + offset.y) / cellHeight
    );

    const boundedRow = Math.max(
      0,
      Math.min(this.gridRows() - comp.rowSpan, estimatedRow)
    );
    const boundedCol = Math.max(
      0,
      Math.min(this.gridCols() - comp.colSpan, estimatedCol)
    );

    if (
      !this.canPlaceComponentAt(
        boundedRow,
        boundedCol,
        comp.rowSpan,
        comp.colSpan
      )
    ) {
      console.warn('Espaço ocupado ao mover!');
      return;
    }

    this.layout.update((prev) =>
      prev.map((c) => {
        if (c === comp) {
          return { ...c, row: boundedRow, col: boundedCol };
        }
        return c;
      })
    );
  }
  // --- Resize state and handlers ---
  private resizingComponent: PositionedComponent | null = null;
  private initialMouseX = 0;
  private initialMouseY = 0;
  private initialColSpan = 1;
  private initialRowSpan = 1;

  startResize(event: MouseEvent, comp: PositionedComponent): void {
    event.preventDefault();
    this.resizingComponent = comp;
    this.initialMouseX = event.clientX;
    this.initialMouseY = event.clientY;
    this.initialColSpan = comp.colSpan;
    this.initialRowSpan = comp.rowSpan;

    window.addEventListener('mousemove', this.handleResizing);
    window.addEventListener('mouseup', this.stopResize);
  }

  private handleResizing = (event: MouseEvent): void => {
    if (!this.resizingComponent) return;

    const gridElement = document.querySelector('.grid') as HTMLElement;
    if (!gridElement) return;

    const rect = gridElement.getBoundingClientRect();
    const cellWidth = rect.width / this.gridCols();
    const cellHeight = rect.height / this.gridRows();

    const deltaX = event.clientX - this.initialMouseX;
    const deltaY = event.clientY - this.initialMouseY;

    const additionalCols = Math.round(deltaX / cellWidth);
    const additionalRows = Math.round(deltaY / cellHeight);

    const newColSpan = Math.min(
      this.gridCols() - this.resizingComponent.col,
      Math.max(1, this.initialColSpan + additionalCols)
    );
    const newRowSpan = Math.min(
      this.gridRows() - this.resizingComponent.row,
      Math.max(1, this.initialRowSpan + additionalRows)
    );

    this.layout.update((prev) =>
      prev.map((c) =>
        c === this.resizingComponent
          ? { ...c, colSpan: newColSpan, rowSpan: newRowSpan }
          : c
      )
    );
  };

  private stopResize = (): void => {
    window.removeEventListener('mousemove', this.handleResizing);
    window.removeEventListener('mouseup', this.stopResize);
    this.resizingComponent = null;
  };
}
