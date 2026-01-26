/**
 * Migration script to move projects from projects.json to Supabase
 * 
 * Usage:
 * 1. Make sure you have set up your Supabase project and added credentials to .env.local
 * 2. Run: npx tsx scripts/migrate-to-supabase.ts
 */

import { readFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env.local') })

const PROJECTS_FILE = path.join(process.cwd(), 'data', 'projects.json')

interface Project {
  id: string
  title: string
  category: string
  description: string
  completion: string
  details: string[]
  images: string[]
  createdAt: string
  updatedAt: string
}

async function migrateProjects() {
  // Check for Supabase credentials
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing Supabase credentials!')
    console.error('Please add the following to your .env.local file:')
    console.error('NEXT_PUBLIC_SUPABASE_URL=your-project-url')
    console.error('NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key')
    process.exit(1)
  }

  // Check if projects.json exists
  if (!existsSync(PROJECTS_FILE)) {
    console.error(`❌ Projects file not found at: ${PROJECTS_FILE}`)
    process.exit(1)
  }

  // Initialize Supabase client
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  // Read projects from JSON file
  console.log('📖 Reading projects from JSON file...')
  const fileContent = await readFile(PROJECTS_FILE, 'utf-8')
  const projects: Project[] = JSON.parse(fileContent)

  console.log(`📦 Found ${projects.length} projects to migrate`)

  // Check if projects already exist in Supabase
  const { data: existingProjects, error: fetchError } = await supabase
    .from('projects')
    .select('id')

  if (fetchError) {
    console.error('❌ Error checking existing projects:', fetchError.message)
    console.error('Make sure you have run the SQL schema in your Supabase dashboard!')
    process.exit(1)
  }

  const existingIds = new Set(existingProjects?.map(p => p.id) || [])
  const projectsToInsert = projects.filter(p => !existingIds.has(p.id))
  const projectsToUpdate = projects.filter(p => existingIds.has(p.id))

  console.log(`\n📊 Migration Summary:`)
  console.log(`   - New projects to insert: ${projectsToInsert.length}`)
  console.log(`   - Existing projects to update: ${projectsToUpdate.length}`)

  // Insert new projects
  if (projectsToInsert.length > 0) {
    console.log('\n➕ Inserting new projects...')
    const projectsToInsertFormatted = projectsToInsert.map(project => ({
      id: project.id,
      title: project.title,
      category: project.category,
      description: project.description,
      completion: project.completion,
      details: project.details,
      images: project.images,
      created_at: project.createdAt,
      updated_at: project.updatedAt
    }))

    const { error: insertError } = await supabase
      .from('projects')
      .insert(projectsToInsertFormatted)

    if (insertError) {
      console.error('❌ Error inserting projects:', insertError.message)
      process.exit(1)
    }

    console.log(`✅ Successfully inserted ${projectsToInsert.length} projects`)
  }

  // Update existing projects
  if (projectsToUpdate.length > 0) {
    console.log('\n🔄 Updating existing projects...')
    let updatedCount = 0

    for (const project of projectsToUpdate) {
      const { error: updateError } = await supabase
        .from('projects')
        .update({
          title: project.title,
          category: project.category,
          description: project.description,
          completion: project.completion,
          details: project.details,
          images: project.images,
          updated_at: project.updatedAt
        })
        .eq('id', project.id)

      if (updateError) {
        console.error(`❌ Error updating project ${project.id}:`, updateError.message)
      } else {
        updatedCount++
      }
    }

    console.log(`✅ Successfully updated ${updatedCount} projects`)
  }

  console.log('\n🎉 Migration completed successfully!')
  console.log('\n📝 Next steps:')
  console.log('   1. Verify your projects in the Supabase dashboard')
  console.log('   2. Test your API routes to ensure they work with Supabase')
  console.log('   3. Once confirmed, you can optionally remove the projects.json file')
}

// Run migration
migrateProjects().catch(error => {
  console.error('❌ Migration failed:', error)
  process.exit(1)
})

