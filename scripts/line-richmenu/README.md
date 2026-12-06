# LINE Rich Menu scripts

Setup: add to `.env.local` (git-ignored):

    LINE_CHANNEL_ACCESS_TOKEN=...

Files: `menu.json` (config, edit areas/actions), `Yokii_RichMenu_2500x1686_311026.jpg` (2500x1686, 516KB).

Flow (replaces Postman):

    npm run richmenu -- list
    npm run richmenu -- create            # prints richMenuId
    npm run richmenu -- upload <id>       # uploads the jpg
    npm run richmenu -- default <id>      # set for all users
    npm run richmenu -- delete <id>

Note: the uri/text values in menu.json are placeholders; replace with the real ones.
