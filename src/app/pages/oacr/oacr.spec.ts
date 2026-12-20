import { ComponentFixture, TestBed } from '@angular/core/testing';
import {describe, it, expect, beforeEach} from 'vitest';

import { Oacr } from './oacr';

describe('Oacr', () => {
  let component: Oacr;
  let fixture: ComponentFixture<Oacr>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Oacr],
    }).compileComponents();

    fixture = TestBed.createComponent(Oacr);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
