import { describe, expect, it } from 'vitest'
import { milestoneCode, reviewSectionFor } from './review-sections'
import { parseCsvSheet } from './workbook-import'

describe('reviewSectionFor', () => {
  it('uses a recognised Section value from the sheet', () => {
    expect(reviewSectionFor({ section: 'Project Management', description: 'Module 1 scripts' })).toBe('project-management')
    expect(reviewSectionFor({ section: 'LMS Development and Design', description: 'Inception report' })).toBe('lms')
    expect(reviewSectionFor({ section: 'Course Development and Instructional Design', description: 'Inception report' })).toBe('course-development')
  })

  it('infers the section from the deliverable title when Section is blank or unrecognised', () => {
    expect(reviewSectionFor({ section: '', description: 'Moodle UAT sign-off' })).toBe('lms')
    expect(reviewSectionFor({ section: '', description: 'Module 2 storyboards' })).toBe('course-development')
    expect(reviewSectionFor({ section: 'Other', description: 'Inception report' })).toBe('project-management')
  })

  it('reads the optional Section column', () => {
    const csv = ['"ID","Deliverable","Section"', '"D1","Inception report","Project Management"', '"D2","Scripts",""'].join('\n')
    const dataset = parseCsvSheet(csv, 'Deliverables and Approvals')
    expect(dataset.deliverables.map((item) => item.section)).toEqual(['Project Management', ''])
  })
})

describe('milestoneCode', () => {
  it('reads the milestone code from sheet values', () => {
    expect(milestoneCode('M1')).toBe('M1')
    expect(milestoneCode('M2 Course design approval')).toBe('M2')
    expect(milestoneCode('m-3')).toBe('M3')
    expect(milestoneCode('Payment gate M4')).toBe('M4')
    expect(milestoneCode('')).toBeNull()
    expect(milestoneCode('Inception')).toBeNull()
  })
})
