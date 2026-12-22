import type { ImageMetadata } from 'astro';
import crochetD from '../assets/work/crochet-site-d.jpg';
import crochetM from '../assets/work/crochet-site-m.jpg';
import ruvanD from '../assets/work/ruvan-site-d.jpg';
import ruvanM from '../assets/work/ruvan-site-m.jpg';
import clinicForm from '../assets/work/clinic-form.jpg';
import clinicM from '../assets/work/clinic-m.jpg';

export interface Project {
  id: string; name: string; type: string; tint: string; layout: 'site' | 'form';
  desktop: ImageMetadata; phone: ImageMetadata; body: string; useful: string;
}

// Sample projects only. Never describe these as D'Artist clients.
export const projects: Project[] = [
  { id: 'crochet', name: 'Crochet By Pihu', type: 'Online store', tint: '#e9c3c6', layout: 'site', desktop: crochetD, phone: crochetM,
    body: 'A one-person handmade business. The owner is right there on the first screen, so people know who they’re buying from.',
    useful: 'People hire a person. Your face and name belong on your site.' },
  { id: 'booking-page', name: 'Clinic booking page', type: 'Booking page', tint: '#3a1741', layout: 'form', desktop: clinicForm, phone: clinicM,
    body: 'One page with one job: get the visitor to book. The form is short and split into steps, so it feels quick to finish.',
    useful: 'This is how a “request a quote” page should feel.' },
  { id: 'ruvan', name: 'Ruvan', type: 'App website', tint: '#c9d2cc', layout: 'site', desktop: ruvanD, phone: ruvanM,
    body: 'A phone app for gyms, explained in one line with one button. Nothing on the screen gets in the way.',
    useful: 'Say what you do in one line. Then make it easy to act.' },
];
