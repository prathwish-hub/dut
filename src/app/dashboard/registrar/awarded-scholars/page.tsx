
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
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { theses } from '@/lib/data';
import ClientOnly from '@/components/client-only';
import { Button } from '@/components/ui/button';
import { Award } from 'lucide-react';

const awardedScholars = theses
  .filter(thesis => thesis.status === 'Approved')
  .map((thesis, i) => ({
    ...thesis,
    prn: `PRN2023${i.toString().padStart(3, '0')}`,
  }));

export type AwardedScholarData = (typeof awardedScholars)[0];

export const columns: ColumnDef<AwardedScholarData>[] = [
  {
    accessorKey: 'scholar.name',
    header: 'Scholar Name',
    cell: ({ row }) => (
       <Link href={`/dashboard/registrar/scholars/${row.original.scholar.name.toLowerCase().replace(' ', '-')}`} className="font-medium text-primary hover:underline">
        {row.getValue('scholar.name')}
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
            {row.getValue('title')}
        </Link>
    )
  },
  {
    accessorKey: 'submissionDate',
    header: 'Awarded On', // Assuming submission date is close to award date
    cell: ({ row }) => new Date(row.original.submissionDate).toLocaleDateString(),
  },
];

export default function AwardedScholarsPage() {
  const table = useReactTable({
    data: awardedScholars,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
     <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2"><Award /> Awarded Scholars</h1>
        <p className="text-muted-foreground">A directory of all scholars who have successfully been awarded their degree.</p>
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
