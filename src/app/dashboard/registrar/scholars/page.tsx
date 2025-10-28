'use client';

import * as React from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
} from 'lucide-react';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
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
import { users as allUsers, theses } from '@/lib/data';
import ClientOnly from '@/components/client-only';

// Mocking the required fields for the user data
const scholars = allUsers.filter(u => u.role === 'Scholar').map((u, i) => ({
  ...u,
  prn: `PRN2023${i.toString().padStart(3, '0')}`,
  trn: `TRN2023${i.toString().padStart(3, '0')}`,
  isVerified: i % 2 === 0, // Mocking verification status
  joinedYear: 2023,
  thesis: theses.find(t => t.scholar.name === u.name)
}));

export type ScholarData = (typeof scholars)[0];

const getStatusBadge = (status?: string) => {
    if (!status) return <Badge variant="outline">Not Submitted</Badge>;
    switch (status) {
      case 'Approved':
      case 'Approved by VC':
        return <Badge variant="default">Approved</Badge>;
      case 'With Registrar':
      case 'With VC':
        return <Badge className="bg-blue-500 text-white">With Admin</Badge>;
      case 'With Guide':
        return <Badge variant="secondary">With Guide</Badge>;
      default:
        return <Badge variant="destructive">{status}</Badge>;
    }
};

export const columns: ColumnDef<ScholarData>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Scholar Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue('name')}</div>,
  },
  {
    accessorKey: 'prn',
    header: 'PRN/TRN',
    cell: ({ row }) => (
      <div>
        <p>{row.original.prn}</p>
        <p className="text-xs text-muted-foreground">{row.original.trn}</p>
      </div>
    ),
  },
  {
    accessorKey: 'thesis.department',
    header: 'Department',
    cell: ({ row }) => <div>{row.original.thesis?.department || 'N/A'}</div>
  },
  {
    accessorKey: 'thesis.guide.name',
    header: 'Guide',
    cell: ({ row }) => <div>{row.original.thesis?.guide.name || 'N/A'}</div>
  },
  {
    accessorKey: 'joinedYear',
    header: 'Joined Year'
  },
  {
    accessorKey: 'thesis.status',
    header: 'Thesis Status',
    cell: ({ row }) => getStatusBadge(row.original.thesis?.status),
  },
  {
    accessorKey: 'isVerified',
    header: 'Verification',
    cell: ({ row }) => row.getValue('isVerified') ? <Badge variant="default">Verified</Badge> : <Badge variant="secondary">Pending</Badge>
  },
  {
    id: 'actions',
    enableHiding: false,
    cell: ({ row }) => {
      const scholar = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem asChild><Link href={`/dashboard/registrar/scholars/${scholar.id}`}>View Details</Link></DropdownMenuItem>
            <DropdownMenuItem>Revoke Verification</DropdownMenuItem>
            <DropdownMenuSeparator />
            {scholar.thesis && <DropdownMenuItem asChild><Link href={`/dashboard/theses/${scholar.thesis.id}`}>View Thesis</Link></DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export default function ScholarsDirectoryPage() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data: scholars,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
     <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Scholars Directory</h1>
        <p className="text-muted-foreground">View and manage all enrolled scholars in the university system.</p>
      </div>
      <ClientOnly>
        <Card>
          <CardHeader>
            <CardTitle>All Scholars</CardTitle>
            <CardDescription>A list of all scholars registered in the system.</CardDescription>
          </CardHeader>
          <CardContent>
              <div className="flex items-center py-4">
              <Input
                  placeholder="Filter by name..."
                  value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
                  onChange={(event) =>
                  table.getColumn('name')?.setFilterValue(event.target.value)
                  }
                  className="max-w-sm"
              />
              <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="ml-auto">
                      Columns <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                  {table
                      .getAllColumns()
                      .filter((column) => column.getCanHide())
                      .map((column) => {
                      return (
                          <DropdownMenuItem
                          key={column.id}
                          className="capitalize"
                          onSelect={(e) => {
                              e.preventDefault();
                              column.toggleVisibility(!column.getIsVisible());
                          }}
                          >
                          {column.id}
                          </DropdownMenuItem>
                      );
                      })}
                  </DropdownMenuContent>
              </DropdownMenu>
              </div>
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
                          No results.
                      </TableCell>
                      </TableRow>
                  )}
                  </TableBody>
              </Table>
              </div>
              <div className="flex items-center justify-end space-x-2 py-4">
              <div className="flex-1 text-sm text-muted-foreground">
                  {table.getFilteredSelectedRowModel().rows.length} of{' '}
                  {table.getFilteredRowModel().rows.length} row(s) selected.
              </div>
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
