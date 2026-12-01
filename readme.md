# Prisma8 Studio

**One command to launch Prisma Studio across Prisma ORM versions.**

Prisma8 Studio is a lightweight CLI tool that simplifies launching Prisma Studio in your Prisma projects.

Instead of remembering different commands and workarounds for different Prisma versions, just run:

```bash
npx prisma8 studio
```

## Features

- **Automatic version detection** — detects the Prisma version installed in your project.
- **Prisma 7 support** — launches Studio using your project's local Prisma CLI.
- **Prisma 8 support** — uses the Prisma 7 Studio CLI workaround.
- **Environment loading** — automatically reads `DATABASE_URL` from your project's `.env` file.
- **Simple command** — no need to remember long Prisma CLI commands.
- **Lightweight** — designed to work as a development dependency.

## Requirements

- Node.js 18 or later
- npm
- Prisma installed in your project
- A valid `DATABASE_URL` in your `.env` file for the Prisma 8 workaround

## Installation

Install Prisma8 Studio as a development dependency:

```bash
npm install -D prisma8 studio
```

## Usage

Run Prisma8 Studio directly:

```bash
npx prisma8 studio
```

Or add it to your `package.json`:

```json
{
  "scripts": {
    "studio": "prisma8 studio"
  }
}
```

Then simply run:

```bash
npm run studio
```

That's it!

## How It Works

Prisma8 Studio detects the Prisma version installed in your project and selects the appropriate launch method.

| Prisma version | Launch behavior |
|---|---|
| Prisma 7 | Uses your project's local Prisma CLI |
| Prisma 8 | Uses the Prisma 7 Studio CLI workaround |

### Prisma 7

Prisma8 Studio launches Studio using the Prisma CLI already installed in your project.

### Prisma 8

Since the Prisma 8 CLI does not provide the same Studio command, Prisma8 Studio uses a compatible Prisma 7 CLI from outside your project directory and passes your database URL explicitly.

This avoids requiring you to remember or manually execute the workaround.

## Environment Variables

Prisma8 Studio automatically loads the `.env` file from your project root.

Example:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

For Prisma 8, `DATABASE_URL` is required by the launcher.

**Important:** Never commit your `.env` file or expose your database credentials.

## Passing Arguments

You can forward additional arguments to Prisma Studio:

```bash
npx prisma8 studio --port 7777
```

Or through your npm script:

```bash
npm run studio -- --port 7777
```

## Troubleshooting

### Prisma installation not found

Make sure Prisma is installed in your project:

```bash
npm install -D prisma
```

### DATABASE_URL not found

Check that your project root contains a `.env` file with a valid `DATABASE_URL`.

### Unsupported Prisma version

Prisma8 Studio currently targets Prisma 7 and Prisma 8. Other major versions may not be supported.

## Roadmap

- [ ] Support additional Prisma versions
- [ ] Support `.env.local` and custom environment files
- [ ] Improve monorepo and workspace detection
- [ ] Add more launch configuration options
- [ ] Improve cross-platform compatibility

## Contributing

Contributions, bug reports, and feature requests are welcome!

Feel free to open an issue or submit a pull request.

## Disclaimer

Prisma8 Studio is an independent, community-developed tool. It is not affiliated with, endorsed by, or officially supported by Prisma Data, Inc.

Prisma and Prisma Studio are trademarks of their respective owners.

## License

MIT