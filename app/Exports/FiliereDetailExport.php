<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class FiliereDetailExport implements FromArray, WithHeadings
{
    public function __construct(private array $rows)
    {
    }

    public function headings(): array
    {
        return ['Group', 'Code', 'Students', 'Attendance Rate', 'Average Grade'];
    }

    public function array(): array
    {
        return $this->rows;
    }
}
