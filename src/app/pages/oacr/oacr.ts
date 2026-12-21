import { Component, computed, signal } from '@angular/core';

export type OacrStep = 'root' | 'direct' | 'contract';

export interface OacrCheckItem {
  id: string;
  label: string;
  checked: boolean;
  lastInstance?: boolean;
}

@Component({
  selector: 'app-oacr',
  imports: [],
  templateUrl: './oacr.html',
  styleUrl: './oacr.css',
})
export class Oacr {
  readonly step = signal<OacrStep>('root');

  readonly directItems = signal<OacrCheckItem[]>([
    { id: 'd-1', label: 'Incentive increase', checked: false },
    { id: 'd-2', label: 'check bigger automobiles.', checked: false },
    { id: 'd-3', label: 'review past drivers.', checked: false },
    { id: 'd-4', label: 'Overlapped trips.', checked: false },
    { id: 'd-5', label: 'Promise of a better future order', checked: false, lastInstance: true },
  ]);

  readonly contractItems = signal<OacrCheckItem[]>([
    { id: 'c-1', label: 'Incentive increase', checked: false },
    { id: 'c-2', label: 'check bigger automobiles.', checked: false },
    { id: 'c-3', label: 'review past drivers.', checked: false },
    { id: 'c-4', label: 'Overlapped trips.', checked: false },
    { id: 'c-5', label: 'Promise of a better future order', checked: false, lastInstance: true },
  ]);

  readonly activeItems = computed<OacrCheckItem[]>(() => {
    if (this.step() === 'direct') {
      return this.directItems();
    }
    if (this.step() === 'contract') {
      return this.contractItems();
    }
    return [];
  });

  readonly completedCount = computed(
    () => this.activeItems().filter((item) => item.checked).length,
  );

  selectPath(path: 'direct' | 'contract'): void {
    this.step.set(path);
  }

  goBack(): void {
    this.step.set('root');
  }

  toggleItem(id: string): void {
    const currentStep = this.step();
    if (currentStep === 'direct') {
      this.directItems.update((items) =>
        items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
      );
    } else if (currentStep === 'contract') {
      this.contractItems.update((items) =>
        items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
      );
    }
  }

  resetChecklist(): void {
    const currentStep = this.step();
    if (currentStep === 'direct') {
      this.directItems.update((items) => items.map((item) => ({ ...item, checked: false })));
    } else if (currentStep === 'contract') {
      this.contractItems.update((items) => items.map((item) => ({ ...item, checked: false })));
    }
  }
}
