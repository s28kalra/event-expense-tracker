This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

[Demo Video] (https://drive.google.com/file/d/1yrLDC2ijcBadK1gOpXFKB_q9n7VvZTBz/view?usp=drive_link)

## Getting Started (Windows)

### Step 1 — Install Node.js v22

Download and install from **nodejs.org** (choose v22 LTS). Verify:

```cmd
node -v
npm -v
```

### Step 2 — Open the project folder

```cmd
cd "C:\path\to\Event-expence-tracker"
dir package.json
```

### Step 3 — Install dependencies

```cmd
npm install
```

If you get a "next is not recognized" error later, try:

```cmd
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Step 4 — Add your Anthropic API key

Open `.env` and fill in:

```
ANTHROPIC_API_KEY="your-key-here"
```

### Step 5 — Run Prisma migration (first time only)

```cmd
npx prisma migrate dev --name init
```

### Step 6 — Start the dev server

```cmd
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

> Always use `npm run dev` — never run `next dev` directly.

### Troubleshooting

| Issue | Fix |
|---|---|
| `npm install` — "no such file" | Make sure you're in the project root (where `package.json` is) |
| `prisma migrate` fails | Check your `DATABASE_URL` in `.env` is correct |
| Port 3000 in use | Run `npm run dev -- -p 3001` |
| Google login fails | Add `http://localhost:3000` as an authorized redirect URI in Google Cloud Console |

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
