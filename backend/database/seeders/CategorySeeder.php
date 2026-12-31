<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Runs on every deploy, so leave a list that already exists alone
        if ( Category::exists() ) return;

        Category::create(['name' => 'Equipment']);
        Category::create(['name' => 'Medicine']);
        Category::create(['name' => 'Fertilizer']);
        Category::create(['name' => 'Seeder']);
        Category::create(['name' => 'Insecticide']);
        Category::create(['name' => 'Drone']);

    }
}
