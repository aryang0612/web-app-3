'use client';

import { Fragment, useState } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { ChevronDownIcon, CheckIcon, CalendarIcon } from '@heroicons/react/24/outline';

interface DateRange {
  value: string;
  label: string;
  description?: string;
}

interface DateRangeDropdownProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
}

const dateRanges: DateRange[] = [
  { value: 'ytd', label: 'Year to Date', description: 'Jan 1 - Present' },
  { value: 'q4', label: 'Q4 2024', description: 'Oct - Dec 2024' },
  { value: 'q3', label: 'Q3 2024', description: 'Jul - Sep 2024' },
  { value: 'q2', label: 'Q2 2024', description: 'Apr - Jun 2024' },
  { value: 'q1', label: 'Q1 2024', description: 'Jan - Mar 2024' },
  { value: 'last-month', label: 'Last Month', description: 'Previous month' },
  { value: 'last-quarter', label: 'Last Quarter', description: 'Previous quarter' },
  { value: 'custom', label: 'Custom Range', description: 'Select dates' },
];

export default function DateRangeDropdown({ selectedPeriod, onPeriodChange }: DateRangeDropdownProps) {
  const selectedRange = dateRanges.find(range => range.value === selectedPeriod) || dateRanges[0];

  return (
    <div className="relative">
      <Listbox value={selectedPeriod} onChange={onPeriodChange}>
        <div className="relative mt-1">
          <Listbox.Button className="relative w-full cursor-default rounded-2xl bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm py-3 pl-4 pr-12 text-left shadow-lg border border-slate-200/40 dark:border-gray-600/40 focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent hover:shadow-xl transition-all duration-200">
            <div className="flex items-center space-x-3">
              <CalendarIcon className="h-5 w-5 text-slate-400 dark:text-gray-400" />
              <div className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium text-slate-800 dark:text-white">
                  {selectedRange.label}
                </span>
                {selectedRange.description && (
                  <span className="block truncate text-[13px] text-slate-500 dark:text-gray-400 mt-0.5">
                    {selectedRange.description}
                  </span>
                )}
              </div>
            </div>
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <ChevronDownIcon
                className="h-5 w-5 text-slate-400 dark:text-gray-400"
                aria-hidden="true"
              />
            </span>
          </Listbox.Button>
          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-2xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm py-1 text-base shadow-xl ring-1 ring-slate-200/60 dark:ring-gray-700/60 focus:outline-none sm:text-sm">
              {dateRanges.map((range) => (
                <Listbox.Option
                  key={range.value}
                  className={({ active }) =>
                    `relative cursor-default select-none py-3 pl-10 pr-4 transition-all duration-200 ${
                      active ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:text-purple-200' : 'text-slate-900 dark:text-white'
                    }`
                  }
                  value={range.value}
                >
                  {({ selected }) => (
                    <>
                      <div className="flex flex-col">
                        <span
                          className={`block truncate ${
                            selected ? 'font-medium' : 'font-normal'
                          }`}
                        >
                          {range.label}
                        </span>
                        {range.description && (
                          <span className="block truncate text-[13px] text-slate-500 dark:text-gray-400 mt-0.5">
                            {range.description}
                          </span>
                        )}
                      </div>
                      {selected ? (
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-purple-600 dark:text-purple-400">
                          <CheckIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      </Listbox>
    </div>
  );
} 