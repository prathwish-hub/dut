
'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from '@/components/ui/card';
import Link from 'next/link';
import { theses, users } from '@/lib/data';
import ClientOnly from '@/components/client-only';
import { Button } from '@/components/ui/button';
import { Award, Building, Calendar, GraduationCap } from 'lucide-react';
import { useMemo } from 'react';

const awardedScholars = theses
  .filter(thesis => thesis.status === 'Approved' || thesis.status === 'Awarded')
  .map((thesis, i) => ({
    ...thesis,
    prn: `PRN2023${i.toString().padStart(3, '0')}`,
    yearOfAward: new Date(thesis.submissionDate).getFullYear(),
  }));

export type AwardedScholarData = (typeof awardedScholars)[0];

export const columns: ColumnDef<AwardedScholarData>[] = [
  {
    accessorKey: 'scholar.name',
    header: 'Scholar Name',
    cell: ({ row }) => (
       <Link href={`/dashboard/registrar/scholars/${row.original.scholar.name.toLowerCase().replace(' ', '-')}`} className="font-medium text-primary hover:underline">
        {row.original.scholar.name}
      </Link>
    ),
  },
  {
    accessorKey: 'prn',
    header: 'PRN',
  },
  {
    accessorKey: 'department',
    header: 'Department',
  },
  {
    accessorKey: 'guide.name',
    header: 'Guide',
  },
   {
    accessorKey: 'title',
    header: 'Thesis Title',
    cell: ({ row }) => (
        <Link href={`/dashboard/theses/${row.original.id}`} className="hover:underline">
            {row.original.title}
        </Link>
    )
  },
  {
    accessorKey: 'yearOfAward',
    header: 'Year of Award',
  },
];

export default function AwardedScholarsPage() {
  const table = useReactTable({
    data: awardedScholars,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  
  const stats = useMemo(() => {
    const distinctGuides = new Set(awardedScholars.map(s => s.guide.id)).size;
    const distinctDepartments = new Set(awardedScholars.map(s => s.department)).size;
    const currentYearAwards = awardedScholars.filter(s => s.yearOfAward === new Date().getFullYear()).length;
    return {
      total: awardedScholars.length,
      distinctGuides,
      distinctDepartments,
      currentYearAwards
    }
  }, []);

  return (
     <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2"><Award /> Awarded Scholars</h1>
        <p className="text-muted-foreground">A directory of all scholars who have successfully been awarded their degree.</p>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Awarded Scholars</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Distinct Guides</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.distinctGuides}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments Covered</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.distinctDepartments}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Year Awards</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.currentYearAwards}</div></CardContent>
        </Card>
      </div>


      <ClientOnly>
        <Card>
          <CardHeader>
            <CardTitle>Awarded Scholars List</CardTitle>
            <CardDescription>A complete record of successfully graduated research scholars.</CardDescription>
          </CardHeader>
          <CardContent>
              <div className="rounded-md border">
              <Table>
                  <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                          return (
                          <TableHead key={header.id}>
                              {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                  )}
                          </TableHead>
                          );
                      })}
                      </TableRow>
                  ))}
                  </TableHeader>
                  <TableBody>
                  {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row) => (
                      <TableRow
                          key={row.id}
                          data-state={row.getIsSelected() && 'selected'}
                      >
                          {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                              {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                              )}
                          </TableCell>
                          ))}
                      </TableRow>
                      ))
                  ) : (
                      <TableRow>
                      <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center"
                      >
                          No awarded scholars found.
                      </TableCell>
                      </TableRow>
                  )}
                  </TableBody>
              </Table>
              </div>
              <div className="flex items-center justify-end space-x-2 py-4">
              <div className="space-x-2">
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  >
                  Previous
                  </Button>
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  >
                  Next
                  </Button>
              </div>
              </div>
          </CardContent>
        </Card>
      </ClientOnly>
    </div>
  );
}
