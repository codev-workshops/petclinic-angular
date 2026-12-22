/*
 *
 *  * Copyright 2016-2018 the original author or authors.
 *  *
 *  * Licensed under the Apache License, Version 2.0 (the "License");
 *  * you may not use this file except in compliance with the License.
 *  * You may obtain a copy of the License at
 *  *
 *  *      http://www.apache.org/licenses/LICENSE-2.0
 *  *
 *  * Unless required by applicable law or agreed to in writing, software
 *  * distributed under the License is distributed on an "AS IS" BASIS,
 *  * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  * See the License for the specific language governing permissions and
 *  * limitations under the License.
 *
 */

import {TestBed} from '@angular/core/testing';
import {DateAdapter, MAT_DATE_FORMATS, MatNativeDateModule} from '@angular/material/core';
import {PETCLINIC_DATE_FORMATS, PETCLINIC_DATE_INPUT, PetclinicDateAdapter} from './petclinic-date-adapter';

describe('PetclinicDateAdapter', () => {
  let adapter: DateAdapter<Date>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MatNativeDateModule],
      providers: [
        {provide: DateAdapter, useClass: PetclinicDateAdapter},
        {provide: MAT_DATE_FORMATS, useValue: PETCLINIC_DATE_FORMATS}
      ]
    });
    adapter = TestBed.inject(DateAdapter);
  });

  it('parses yyyy/MM/dd input as a local date', () => {
    const date = adapter.parse('2020/03/07', PETCLINIC_DATE_INPUT) as Date;
    expect(date.getFullYear()).toBe(2020);
    expect(date.getMonth()).toBe(2);
    expect(date.getDate()).toBe(7);
  });

  it('deserializes yyyy-MM-dd API values as a local date', () => {
    const date = adapter.deserialize('2010-09-07') as Date;
    expect(date.getFullYear()).toBe(2010);
    expect(date.getMonth()).toBe(8);
    expect(date.getDate()).toBe(7);
  });

  it('returns an invalid date for impossible calendar dates', () => {
    const date = adapter.parse('2021/02/30', PETCLINIC_DATE_INPUT) as Date;
    expect(adapter.isValid(date)).toBeFalse();
  });

  it('returns null for empty input', () => {
    expect(adapter.parse('', PETCLINIC_DATE_INPUT)).toBeNull();
  });

  it('formats the input display as yyyy/MM/dd', () => {
    expect(adapter.format(new Date(2015, 0, 5), PETCLINIC_DATE_INPUT)).toBe('2015/01/05');
  });
});
