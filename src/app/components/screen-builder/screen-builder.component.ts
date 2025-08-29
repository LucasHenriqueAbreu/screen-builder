import { DragDropModule } from '@angular/cdk/drag-drop';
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
}
