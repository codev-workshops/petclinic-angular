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

import {formatDate} from '@angular/common';
import {Injectable} from '@angular/core';
import {MatDateFormats, NativeDateAdapter} from '@angular/material/core';

export const PETCLINIC_DATE_INPUT = 'yyyy/MM/dd';

const NUMERIC_DATE = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

export const PETCLINIC_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: PETCLINIC_DATE_INPUT,
  },
  display: {
    dateInput: PETCLINIC_DATE_INPUT,
    monthYearLabel: {year: 'numeric', month: '2-digit'},
    dateA11yLabel: {year: 'numeric', month: 'long', day: 'numeric'},
    monthYearA11yLabel: {year: 'numeric', month: 'long'},
  },
};

/**
 * Native Date adapter that reads and writes the yyyy/MM/dd (or yyyy-MM-dd) dates used by the
 * petclinic forms as local calendar dates, so no day shift happens across time zones.
 */
@Injectable()
export class PetclinicDateAdapter extends NativeDateAdapter {

  override parse(value: unknown, parseFormat?: unknown): Date | null {
    if (typeof value === 'string') {
      const date = this.parseNumericDate(value);
      if (date !== undefined) {
        return date;
      }
    }
    return super.parse(value, parseFormat);
  }

  override format(date: Date, displayFormat: object | string): string {
    if (typeof displayFormat === 'string') {
      if (!this.isValid(date)) {
        throw Error('PetclinicDateAdapter: Cannot format invalid date.');
      }
      return formatDate(date, displayFormat, 'en-US');
    }
    return super.format(date, displayFormat);
  }

  override deserialize(value: unknown): Date | null {
    if (typeof value === 'string') {
      const date = this.parseNumericDate(value);
      if (date !== undefined) {
        return date;
      }
    }
    return super.deserialize(value);
  }

  private parseNumericDate(value: string): Date | undefined {
    const match = NUMERIC_DATE.exec(value.trim());
    if (!match) {
      return undefined;
    }
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    if (month < 0 || month > 11 || day < 1 || day > daysInMonth) {
      return this.invalid();
    }
    return this.createDate(year, month, day);
  }
}
