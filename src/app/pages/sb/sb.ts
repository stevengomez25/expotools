import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-sb',
  imports: [],
  templateUrl: './sb.html',
  styleUrl: './sb.css',
})
export class Sb {
  readonly rawText = signal('');
  readonly jumpLimit = signal(7);
  readonly blocks = signal<string[]>([]);

  readonly outputText = computed(() => this.blocks().join('\n'));

  onTextChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.rawText.set(target.value);
  }

  onLimitChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.jumpLimit.set(Number.isNaN(value) || value < 1 ? 1 : Math.trunc(value));
  }

  processBlocks(): void {
    const limit = Math.max(1, Math.trunc(this.jumpLimit()));
    this.blocks.set(this.extractByBlankCycles(this.rawText(), limit));
  }

  clear(): void {
    this.rawText.set('');
    this.blocks.set([]);
  }

    private extractByBlankCycles(text: string, jumpLimit: number): string[] {
    if (!text) {
      return [];
    }

    const lines = text.split(/\r?\n/);
    const blocks: string[] = [];
    let blankLinesCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.toLowerCase().includes('review bundle')) {
        blankLinesCount = Math.max(0, blankLinesCount - 1);
      }

      const isBlank = line.trim() === '';
      if (isBlank) {
        blankLinesCount++;

        if (blankLinesCount === 2) {
          let nextNonEmptyLine = '';
          for (let j = i + 1; j < lines.length; j++) {
            const candidate = lines[j].trim();
            if (candidate.length > 0) {
              nextNonEmptyLine = candidate;
              break;
            }
          }

          if (nextNonEmptyLine) {
            blocks.push(`${nextNonEmptyLine} | (Evening)`);
          }
        }

        if (blankLinesCount >= jumpLimit) {
          blankLinesCount = 0;
        }
      }
    }

    return blocks;
  }

}
