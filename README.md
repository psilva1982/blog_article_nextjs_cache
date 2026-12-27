# 🥖 Next.js Cache, explained by a bakery

Bread on the shelf is fast. Bread from the oven is fresh. Caching is deciding which one the customer gets, and hoping nobody asks for yesterday's price.

This is the companion code for a (Portuguese) article on [psilva1982.dev](https://psilva1982.dev) about caching with **Cache Components** in Next.js 16. The code is in English, the shop window is in Portuguese, and the bread is imaginary. Sorry. 😔

## 🍞 What's on the shelf

| Part of the page | Strategy | Where to look |
| --- | --- | --- |
| Menu | `'use cache'` + `cacheLife('hours')` + tag | `getMenu()` in `src/features/bakery/bakery-api.ts` |
| Product page | One cache entry per `id` | `src/app/products/[id]/page.tsx` |
| Branch special | Cookie read outside, value passed as argument | `src/features/bakery/special.tsx` |
| Stock | Never cached, streamed with `<Suspense>` | `src/features/bakery/stock.tsx` |
| Price form | Server Action + `updateTag` | `src/features/bakery/actions.ts` |
| Webhook | Route Handler + `revalidateTag(tag, 'max')` | `src/app/api/revalidate/route.ts` |

Every block prints when its batch left the oven, so you can *see* the cache instead of believing in it. 👀

## 🔥 Light the oven

You need Node.js 22 or newer and two terminals.

```bash
npm install
cp .env.example .env.local
npm run api        # terminal 1: a slow API that logs every request
```

```bash
npm run build      # terminal 2: the oven must be on, the build bakes the first batch
npm start
```

Open <http://localhost:3000>, reload a few times and watch terminal 1. The menu stays quiet. The stock never shuts up.

> `npm run dev` works too, but development has its own caching rules. To watch the real behavior, use the production build.

## 🏷️ Change a price behind Next.js's back

```bash
curl -X PATCH http://localhost:4000/products/cheese-bread -d '{"price":700}'
```

Reload: still the old price, because nobody told the shelf. Now tell it:

```bash
curl -X POST http://localhost:3000/api/revalidate -H 'x-revalidate-secret: flour-and-water'
```

First reload, old bread. Second reload, new bread. That's stale-while-revalidate. 🎩

Prefer it right away? Use the form at `/admin`, which calls `updateTag`.

## 🧪 Taste tests

```bash
npm test
```

It builds the app, starts it next to its own oven and counts who knocks on the door. It takes about a minute, half of it waiting for bread to go stale on purpose. ⏳

## ⚠️ Not for real bakeries

The price form has no authentication and the "database" forgets everything when it restarts. Great for learning, terrible for selling bread.
