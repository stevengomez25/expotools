import { ComponentFixture, TestBed } from '@angular/core/testing';
import {describe, it, expect, beforeEach} from 'vitest';

import { Oar } from './oar';

describe('Oar', () => {
  let component: Oar;
  let fixture: ComponentFixture<Oar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Oar],
    }).compileComponents();

    fixture = TestBed.createComponent(Oar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
