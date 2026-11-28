import { BookOpen, Code2, GraduationCap, Lamp, Laptop, Palette, Printer, Shirt } from 'lucide-react'
import type { CategoriesContent } from '../types'

export const CATEGORIES: CategoriesContent = {
  badge: 'Browse by category',
  title: 'Find it on SkulPlug',
  cta: { label: 'View all categories', href: '#' },
  items: [
    {
      id: 'textbooks',
      tone: 'product',
      icon: BookOpen,
      title: 'Textbooks',
      description: 'Course materials and past questions',
    },
    {
      id: 'dorm-gear',
      tone: 'product',
      icon: Lamp,
      title: 'Dorm gear',
      description: 'Fans, fridges, lamps, and mattresses',
    },
    {
      id: 'electronics',
      tone: 'product',
      icon: Laptop,
      title: 'Electronics',
      description: 'Phones, laptops, and chargers',
    },
    {
      id: 'fashion',
      tone: 'product',
      icon: Shirt,
      title: 'Fashion',
      description: 'Thrift finds and new drops',
    },
    {
      id: 'design-gigs',
      tone: 'service',
      icon: Palette,
      title: 'Design gigs',
      description: 'Logos, flyers, and UI work',
    },
    {
      id: 'typing-printing',
      tone: 'service',
      icon: Printer,
      title: 'Typing and printing',
      description: 'Assignments, projects, binding',
    },
    {
      id: 'tutoring',
      tone: 'service',
      icon: GraduationCap,
      title: 'Tutoring',
      description: 'Course help from top students',
    },
    {
      id: 'web-code',
      tone: 'service',
      icon: Code2,
      title: 'Web and code',
      description: 'Sites, apps, and final-year projects',
    },
  ],
}
