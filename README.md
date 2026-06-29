# ResumePro - Interactive Resume Builder

## 📝 Description
A modern full-stack resume builder application with real-time interactive preview, automated cloud storage, intelligent AI-powered resume review checks, and polished, professional PDF export capabilities. Built on React 18, Tailwind CSS, and powered securely by Supabase.

## ✨ Features
- **Real-time Preview**: Instantly see your resume visual template update side-by-side as you type.
- **Durable Cloud Storage**: Secure auto-saving directly to a Supabase PostgreSQL database on every keypress with smart debouncing.
- **Robust Authentication**: Secure sign-up and login using email/password authentication via Supabase Auth.
- **Guest Mode**: Try the editor and save your progress to local browser storage instantly without creating an account.
- **AI Health Check**: Run live assessments on your resume and get immediate expert feedback on key sections.
- **Aesthetic Templates**: Choose from beautiful, high-contrast, print-perfect resume layouts.
- **Polished PDF Export**: One-click professional A4 document generation with high-fidelity output.
- **Responsive Layout**: Designed for optimal editing flow on desktops and seamless mobile previews.

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend & Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **PDF Generation**: html2pdf.js
- **Runtime Environment**: Node.js, Express (Dev Server Proxy)

## 📋 Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn package manager
- A Supabase project (Free tier works perfectly)

## 🚀 Getting Started & Installation

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/resumepro.git
cd resumepro
npm install
```

### 2. Connect Your Supabase Project
You can configure a local `.env` or `.env.local` file with the connection keys. For this specific project, the credentials are:
- **Project Name**: `resume builder`
- **Project ID**: `bliqwuhaceozijybatoi`
- **Project URL**: `https://bliqwuhaceozijybatoi.supabase.co`
- **Public Anon/API Key**: `sb_publishable_DzyPwAi9_uAUhfM4q5NJGg_Odsln_HJ`

### 3. Database Schema Setup
Execute the following PostgreSQL script in your Supabase SQL Editor to provision the database tables required for saving resumes:

```sql
create table public.resumes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text default 'My Resume',
  template_id text default 'classic',
  data jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.resumes enable row level security;

-- Create policies for user isolation
create policy "Users can view their own resumes" 
  on public.resumes for select 
  using (auth.uid() = user_id);

create policy "Users can insert their own resumes" 
  on public.resumes for insert 
  with check (auth.uid() = user_id);

create policy "Users can update their own resumes" 
  on public.resumes for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own resumes" 
  on public.resumes for delete 
  using (auth.uid() = user_id);
```

### 4. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to experience the active builder application.

---

## 🔧 Environment Variables

Create a `.env` or `.env.local` file in your root folder:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://bliqwuhaceozijybatoi.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_DzyPwAi9_uAUhfM4q5NJGg_Odsln_HJ

# Fallbacks for dynamic environment configurations
NEXT_PUBLIC_SUPABASE_URL=https://bliqwuhaceozijybatoi.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_DzyPwAi9_uAUhfM4q5NJGg_Odsln_HJ
```

---

## 📁 Project Structure
```text
├── src/
│   ├── components/
│   │   ├── Auth/           # Auth Modal and forms
│   │   ├── ResumeForm.tsx  # Interactive resume input fields
│   │   └── ShareModal.tsx  # Resume share options
│   ├── contexts/
│   │   └── AuthContext.tsx # Context managing currentUser auth states
│   ├── lib/
│   │   ├── api.ts          # Supabase REST client interactions
│   │   └── supabase.ts     # Supabase initialization client
│   ├── types.ts            # Core TypeScript model definitions
│   ├── App.tsx             # Application wrapper, coordinator, & header
│   └── main.tsx            # Main application bootstrap entry
├── package.json
└── README.md
```

---

## 🔐 Security and Policies
- **Row Level Security (RLS)**: Strictly isolates user resumes. Users can only query, modify, or delete records they own.
- **Client-Side Authorization**: Supabase JWT tokens are sent automatically to perform authenticated transactions securely in the background.

## 📄 License
This project is licensed under the MIT License - feel free to build upon it, customize, or distribute.

## 👤 Authors & Acknowledgments
- **Supabase** for providing instant PostgreSQL backends, Webhooks, and secure user management.
- **Vite & React** for the extremely responsive modern single-page frontend.
- **html2pdf.js** for handling elegant layout conversions to PDF.
