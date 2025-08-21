# Code and Theory + Sanity CMS

This is the configuration as code repository for the Code and Theory instance of Sanity CMS.

## Getting started

### 1. Clone this repo:

```sh
git clone git@github.com:codeandtheory/candt_sanity_cms.git # update with the repo URL
cd candt_sanity_cms # update
```

### 2. Use proper Node version:

```sh
nvm use
```

or you can install

```sh
nvm install
```

### 3: Private Github Packages

This project uses private github packages. To get them, we'll need to do the following in order:

1. **Create** permissions in Github
2. **Set** permissions in Yarn
3. **Use** permissions to use Yarn to download the packages from Github.

#### 3a. Create Permissions in Github

This project uses private github packages. To get them, we'll need to do the following

- Read [Creating a personal access token - GitHub Docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token#creating-a-personal-access-token-classic)
- [Create a new Personal Access Token](https://github.com/settings/tokens) with a name like `candt_sanity_cms_token`
- Check the following scopes:
  - `repo`
  - `read:packages`
- Save and create a token

![Screenshot 2024-11-14 at 9 41 48 AM](https://github.com/user-attachments/assets/50e4b656-3dee-47fc-b936-729a04e1f238)

After you have saved the token, _copy it_ to your clipboard. It should look something like `ghp_qvabnetcetcetcetcetc`.

#### 3b. Set permissions in Yarn

**First**, we need to adjust our local `.yarnrc.yml` file slightly by commenting out a single line for `npmAuthToken`:

```yml
# etc..
# etc...
# npmAuthToken: ${NODE_AUTH_TOKEN:-}
```

Don't worry. As we move forward, this critical value will be filled in at a lower level when we set our permissions.

**Second**, we set our permissions from our local git repository. Make sure you have your token ID copied to your clipboard.

```sh
yarn npm login --scope=codeandtheory
```

Here is an example of what that looks like:

```sh
user@CT-user candt_sanity_cms % yarn npm login --scope=codeandtheory
➤ YN0000: Logging in to https://npm.pkg.github.com
➤ YN0000: You seem to be using the GitHub Package Registry. Tokens must be generated with the 'repo', 'write:packages', and 'read:packages' permissions.

✔ Username: · <your_github_user_name>
✔ Token: · ****************************************

➤ YN0000: Successfully logged in
```

📝 📝 📝 [After that command runs successfully](https://yarnpkg.com/cli/npm/login#details), it will update your home folder's `~/.yarnrc.yml` file -- NOT the project's `.yarnrc.yml` file.. You may need to open a new command line or refresh your shell's environment variables before proceeding to the next step. **There are two different`.yarnrc.yml` files. You only need to care about the root `~/.yarnrc.yml` file once.**

#### 3c. Use Permissions to Install Private Github Packages (please note we're using Yarn and not npm):

```sh
yarn
```

Be sure to remove the comments from `.yarnrc.yml` once you have installed all of the packages.

### 5. Add environment variables:

```sh
# .env at root of project
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=
NEXT_PUBLIC_SANITY_API_VERSION=
NEXT_PUBLIC_SANITY_API_TOKEN=
NEXT_PUBLIC_VIMEO_ACCESS_TOKEN=
```

## NextJS

This project uses NextJS deployed on Vercel at the following permanent URLs:

<!-- Optionally add other branches/environments -->

`main` branch -> [https://candt-sanity-cms-be.vercel.app/](https://candt-sanity-cms-be.vercel.app/) <br/>

as well as on ephemeral URLs for each Pull Request.

To run locally:

```sh
yarn dev
```

## Development Tools

### Debugging

This project supports debugging in VS Code from the `.vscode/launch.json` file. In the "Run and Debug" panel, select "Next.js: debug server-side". You can add breakpoints to lines and debug your code.

Read more about Debugging in Visual Studio in a Next.js environement [here](https://nextjs.org/docs/app/building-your-application/configuring/debugging).

## Greenhouse.io Integration

We integrate with Greenhouse.io for their job listings. We copy their data into our Sanity CMS using webhooks.

We need specific values in our .env file to support this:

```Dotenv
GREENHOUSE_API_BOARD_TOKEN=codeandtheory
GREENHOUSE_API_WEBHOOK_SECRET_KEY=your_shared_secret
```

You can find the value for `GREENHOUSE_API_WEBHOOK_SECRET_KEY` in Greenhouse's "Dev Center" under webhooks.

We noticed that we needed to add propagation delay to our webhook. You can add a number between 0 and 30 here: `NEXT_PUBLIC_GREENHOUSE_API_WEBHOOK_PROPAGATION_DELAY_SECONDS`
