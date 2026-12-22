export const services = [
  {
    id: 'website', name: 'Website', visual: 'website',
    line: 'A site that shows your work and makes it easy to call you.',
    body: 'When someone looks you up, your website should answer three questions fast: what you do, where you work and how to reach you.',
    items: ['Built for phones first', 'Photos of your real work', 'Your services and the area you cover', 'A clear way to call, message or book'],
  },
  {
    id: 'google', name: 'Google listing', visual: 'listing',
    line: 'So people nearby can find you when they need you.',
    body: 'Most people check Google before they call. We set up your listing properly and keep it up to date. Nobody can promise you the top spot, and we won’t.',
    items: ['Listing set up or cleaned up', 'Right services, hours and area', 'Photos of your work added', 'A simple way to ask customers for reviews'],
  },
  {
    id: 'social', name: 'Social media', visual: 'social',
    line: 'So people see the work you did last week.',
    body: 'An empty Facebook page makes people wonder if you’re still in business. You send us photos. We turn them into posts.',
    items: ['Facebook and Instagram set up', 'Posts that show your work', 'Captions written for you', 'Posted regularly, so you don’t have to'],
  },
  {
    id: 'ads', name: 'Ads', visual: 'ads',
    line: 'For when you’re ready for more work.',
    body: 'Ads work best when people like what they find after the click. So we start them once your website and listing are ready, not before.',
    items: ['Google, Facebook and Instagram ads', 'Shown in the area you work in', 'You set the budget', 'You can see what was spent and what came in'],
  },
  {
    id: 'follow-up', name: 'Follow-up', visual: 'followup',
    line: 'Every message gets a reply, even when your hands are full.',
    body: 'We use automation and AI to answer new messages right away, offer a time and send a reminder. You step in when you want to.',
    items: ['Instant reply to new messages', 'Customers can book a time', 'Reminders before the appointment', 'Every lead saved in one place'],
  },
] as const;
