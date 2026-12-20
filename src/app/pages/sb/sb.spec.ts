import { ComponentFixture, TestBed } from '@angular/core/testing';
import {describe, it, expect, beforeEach} from 'vitest';

import { Sb } from './sb';

describe('Sb', () => {
  let component: Sb;
  let fixture: ComponentFixture<Sb>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sb],
    }).compileComponents();

    fixture = TestBed.createComponent(Sb);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
