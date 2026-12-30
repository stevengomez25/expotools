import { Component, signal } from '@angular/core';

export type SplitMode = 'none' | 'once' | 'more';

export interface ReminderCardItem {
  id: string;
  body: string;
  splitMode: SplitMode;
  extraDrivers: number;
}

@Component({
  selector: 'app-reminders',
  templateUrl: './reminders.html',
  styleUrl: './reminders.css',
})
export class Reminders {
  readonly rawInput = signal('');
  readonly items = signal<ReminderCardItem[]>([]);
  readonly editingId = signal<string | null>(null);
  readonly editingText = signal('');
  readonly copiedId = signal<string | null>(null);

  private copyTimeout: ReturnType<typeof setTimeout> | null = null;

  onInputChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.rawInput.set(target.value);
  }

  private detectSplitFromText(text: string): { mode: SplitMode; drivers: number } {
    const driverMatch = text.match(/\bplease\s+send\s+(\d+)\s+drivers?\b/i);
    if (driverMatch) {
      const count = Number(driverMatch[1]);
      if (count <= 2) {
        return { mode: 'once', drivers: 3 };
      }
      return { mode: 'more', drivers: Math.max(3, Math.trunc(count)) };
    }

    return { mode: 'none', drivers: 3 };
  }

  private cleanSingleLine(line: string): string {
    const withoutMarker = line
      .replace(/^[ \t\u00A0]+/, '')
      .replace(/^(?:[•◦▪●∙‣\-*+]>?|[\d]+[.)])\s*/, '')
      .replace(/[ \t\u00A0]{2,}/g, ' ')
      .trimEnd();

    const withoutKeywordPhrase = withoutMarker.replace(
      /\bplease\s+(?:send\s+\d+\s+drivers?|send\s+a\s+large\s+SUV\s+or\s+van)\b[^\r\n]*/gi,
      '',
    );

    return withoutKeywordPhrase
      .replace(/[ \t\u00A0]{2,}/g, ' ')
      .trim();
  }

  private parseBlocksIntoCards(raw: string): ReminderCardItem[] {
    const trimmed = raw.trim();
    if (!trimmed) {
      return [];
    }

    const hasBlankLineSeparators = /\r?\n[ \t]*\r?\n/.test(trimmed);
    const rawBlocks = hasBlankLineSeparators
      ? trimmed.split(/\r?\n[ \t]*\r?\n/)
      : trimmed.split(/\r?\n/);

    const cards: ReminderCardItem[] = [];

    for (let i = 0; i < rawBlocks.length; i++) {
      const block = rawBlocks[i];
      const detected = this.detectSplitFromText(block);

      const cleanedLines = block
        .split(/\r?\n/)
        .map((subLine) => this.cleanSingleLine(subLine))
        .filter((subLine) => subLine.length > 0);

      if (cleanedLines.length > 0) {
        cards.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          body: cleanedLines.join('\n'),
          splitMode: detected.mode,
          extraDrivers: detected.drivers,
        });
      }
    }

    return cards;
  }

  onPaste(event: ClipboardEvent): void {
    const html = event.clipboardData?.getData('text/html');
    if (!html) {
      return;
    }

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const listItems = Array.from(doc.querySelectorAll('li'));

    if (listItems.length > 0) {
      event.preventDefault();

      const blocks = listItems
        .map((li) => {
          const innerHtmlWithBreaks = li.innerHTML
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/(p|div|li)>/gi, '\n');
          const tempDoc = new DOMParser().parseFromString(innerHtmlWithBreaks, 'text/html');
          const text = (tempDoc.body.textContent ?? '')
            .split(/\r?\n/)
            .map((l) => l.replace(/[ \t\u00A0]+/g, ' ').trim())
            .filter((l) => l.length > 0)
            .join('\n');

          return text;
        })
        .filter((block) => block.length > 0);

      this.rawInput.set(blocks.join('\n\n'));
    }
  }

  generateCards(): void {
    const cards = this.parseBlocksIntoCards(this.rawInput());
    this.cancelEdit();
    this.items.set(cards);
  }

  private extractOrderNumber(body: string): string {
    const firstPart = body.split(' - ')[0]?.trim();
    return firstPart || 'ordernumber';
  }

  buildCardText(item: ReminderCardItem): string {
    const orderNumber = this.extractOrderNumber(item.body);
    const base = `Hello drivername! This is Steven from Expedite! I wanted to confirm a few details about your order #${orderNumber}.`;

    let prefix = base;
    if (item.splitMode === 'once') {
      prefix = `${base} This is a split order between you and another driver. Please wait for the other driver to arrive and do not attempt to complete the whole order by yourself.`;
    } else if (item.splitMode === 'more') {
      const count = Math.max(3, Math.trunc(item.extraDrivers || 3));
      prefix = `${base} This is a split order between you and ${count} other drivers. Please wait for the other drivers to arrive before starting and do not attempt to complete the whole order by yourself.`;
    } else {
      prefix = `${base} This is a large order, so please make sure to get there on time and let us know if you have any issues.`;
    }

    return `${prefix}\n${item.body}`;
  }

  toggleItemSplitMode(id: string, mode: 'once' | 'more', event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.items.update((current) =>
      current.map((card) => {
        if (card.id !== id) {
          return card;
        }
        const nextMode: SplitMode = checked ? mode : 'none';
        const nextDrivers =
          nextMode === 'more' ? Math.max(3, Math.trunc(card.extraDrivers || 3)) : card.extraDrivers;
        return {
          ...card,
          splitMode: nextMode,
          extraDrivers: nextDrivers,
        };
      }),
    );
  }

  onItemDriversChange(id: string, event: Event): void {
    const rawValue = Number((event.target as HTMLInputElement).value);
    const normalized = Number.isNaN(rawValue) ? 3 : Math.max(3, Math.trunc(rawValue));

    this.items.update((current) =>
      current.map((card) => (card.id === id ? { ...card, extraDrivers: normalized } : card)),
    );
  }

  clearAll(): void {
    this.rawInput.set('');
    this.items.set([]);
    this.cancelEdit();
    this.copiedId.set(null);
  }

  startEdit(item: ReminderCardItem): void {
    this.editingId.set(item.id);
    this.editingText.set(this.buildCardText(item));
  }

  onEditChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.editingText.set(target.value);
  }

  saveEdit(id: string): void {
    const updated = this.editingText().trim();
    if (!updated) {
      return;
    }

    const base =
      'Hello drivername! This is Steven from Expedite! I wanted to confirm a few details about your order #ordernumber.';
    const oncePrefix = `${base} This is a split order between you and another driver. Please wait for the other driver to arrive and do not attempt to complete the whole order by yourself.`;

    this.items.update((current) =>
      current.map((card) => {
        if (card.id !== id) {
          return card;
        }
        const morePrefix = `${base} This is a split order between you and ${Math.max(3, card.extraDrivers)} other drivers. Please wait for the other drivers to arrive before starting and do not attempt to complete the whole order by yourself.`;

        let strippedBody = updated;
        for (const p of [morePrefix, oncePrefix, base]) {
          if (strippedBody.startsWith(p)) {
            strippedBody = strippedBody.slice(p.length).trim();
            break;
          }
        }

        return {
          ...card,
          body: strippedBody || updated,
        };
      }),
    );
    this.cancelEdit();
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editingText.set('');
  }

  async copyItem(item: ReminderCardItem): Promise<void> {
    const textToCopy = this.buildCardText(item);
    try {
      await navigator.clipboard.writeText(textToCopy);
      this.copiedId.set(item.id);

      if (this.copyTimeout) {
        clearTimeout(this.copyTimeout);
      }

      this.copyTimeout = setTimeout(() => {
        if (this.copiedId() === item.id) {
          this.copiedId.set(null);
        }
      }, 1500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);

      this.copiedId.set(item.id);
      setTimeout(() => {
        if (this.copiedId() === item.id) {
          this.copiedId.set(null);
        }
      }, 1500);
    }
  }
}
