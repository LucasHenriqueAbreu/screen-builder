import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop } from '@angular/cdk/drag-drop';

interface GridItem {
  id: number;
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  columns = 4;
  rows = 4;
  gap = 10;

  nextId = 1;
  items: GridItem[] = [];

  addItem(): void {
    this.items.push({
      id: this.nextId++,
      row: 1,
      col: 1,
      rowSpan: 1,
      colSpan: 1,
    });
  }

  removeItem(id: number): void {
    this.items = this.items.filter((i) => i.id !== id);
  }

  getCssCode(): string {
    return `
.grid {
  display: grid;
  grid-template-columns: repeat(${this.columns}, 1fr);
  grid-template-rows: repeat(${this.rows}, 1fr);
  gap: ${this.gap}px;
}
    `.trim();
  }

  private resizingItem: GridItem | null = null;
  private draggingItem: GridItem | null = null;

  onResizeStart(event: MouseEvent, item: GridItem) {
    event.preventDefault();
    this.resizingItem = item;

    const startX = event.clientX;
    const startY = event.clientY;
    const startColSpan = item.colSpan;
    const startRowSpan = item.rowSpan;

    const grid = (event.target as HTMLElement).closest('.grid')!;
    const gridWidth = grid.clientWidth;
    const gridHeight = grid.clientHeight;

    const cellWidth =
      (gridWidth - this.gap * (this.columns - 1)) / this.columns;
    const cellHeight = (gridHeight - this.gap * (this.rows - 1)) / this.rows;

    const onMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const newColSpan = Math.max(
        1,
        Math.min(
          this.columns - item.col + 1,
          startColSpan + Math.round(dx / (cellWidth + this.gap))
        )
      );
      const newRowSpan = Math.max(
        1,
        Math.min(
          this.rows - item.row + 1,
          startRowSpan + Math.round(dy / (cellHeight + this.gap))
        )
      );

      item.colSpan = newColSpan;
      item.rowSpan = newRowSpan;
    };

    const onMouseUp = () => {
      this.resizingItem = null;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  onDragStart(event: MouseEvent, item: GridItem) {
    event.preventDefault();
    this.draggingItem = item;

    const startX = event.clientX;
    const startY = event.clientY;
    const startCol = item.col;
    const startRow = item.row;

    const grid = (event.target as HTMLElement).closest('.grid')!;
    const colCount = this.columns;
    const rowCount = this.rows;
    const gap = this.gap;

    const gridWidth = grid.clientWidth;
    const gridHeight = grid.clientHeight;
    const cellWidth = (gridWidth - gap * (colCount - 1)) / colCount;
    const cellHeight = (gridHeight - gap * (rowCount - 1)) / rowCount;

    const onMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const colOffset = Math.round(dx / (cellWidth + gap));
      const rowOffset = Math.round(dy / (cellHeight + gap));

      item.col = Math.min(colCount, Math.max(1, startCol + colOffset));
      item.row = Math.min(rowCount, Math.max(1, startRow + rowOffset));
    };

    const onMouseUp = () => {
      this.draggingItem = null;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  addItemAtSlot(index: number): void {
    const row = Math.floor(index / this.columns) + 1;
    const col = (index % this.columns) + 1;

    this.items.push({
      id: this.nextId++,
      row,
      col,
      rowSpan: 1,
      colSpan: 1,
    });
  }

  onItemDrop(event: CdkDragDrop<GridItem[]>, item: GridItem): void {
    const grid = (event.dropPoint as any)?.element?.nativeElement?.closest(
      '.grid'
    ) as HTMLElement;
    if (!grid) return;

    const gridWidth = grid.clientWidth;
    const gridHeight = grid.clientHeight;

    const cellWidth =
      (gridWidth - this.gap * (this.columns - 1)) / this.columns;
    const cellHeight = (gridHeight - this.gap * (this.rows - 1)) / this.rows;

    const col = Math.max(
      1,
      Math.min(
        this.columns,
        Math.round(event.dropPoint.x / (cellWidth + this.gap)) + 1
      )
    );

    const row = Math.max(
      1,
      Math.min(
        this.rows,
        Math.round(event.dropPoint.y / (cellHeight + this.gap)) + 1
      )
    );

    item.col = col;
    item.row = row;
  }
}
