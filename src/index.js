require('dotenv').config()
const { Client, GatewayIntentBits, Partials } = require('discord.js')

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message],
})

const TOKEN = process.env.DISCORD_TOKEN
const ALLOWED_USER_ID = 'votre id'

if (!TOKEN) {
  console.error('DISCORD_TOKEN manquant (définissez-le dans .env ou variable système)')
  process.exit(1)
}

client.once('ready', () => {
  console.log(`Connecté en tant que ${client.user.tag}`)
})

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function safeSend(message, text) {
  try {
    const channel = await client.channels.fetch(message.channelId)
    return channel.send(text)
  } catch (e) {
    if (message.channel) {
      try {
        return message.channel.send(text)
      } catch {}
    }
  }
}

client.on('messageCreate', async (message) => {
  if (message.author.bot) return
  if (!message.guild) return

  const prefix = '-mp all '
  if (!message.content.startsWith(prefix)) return

  if (message.author.id !== ALLOWED_USER_ID) {
    await message.reply("Vous n'êtes pas autorisé à utiliser cette commande.")
    return
  }

  const content = message.content.slice(prefix.length).trim()
  if (!content) {
    await safeSend(message, 'Veuillez fournir un message à envoyer.')
    return
  }

  await safeSend(
    message,
    "Envoi des messages privés à tous les membres. Cela peut prendre du temps."
  )

  try {
    const members = await message.guild.members.fetch({ force: true })
    let success = 0
    let fail = 0

    for (const [, member] of members) {
      if (member.user.bot) continue
      try {
        await member.send(content)
        success++
        await sleep(1500)
      } catch (err) {
        fail++
        await sleep(500)
      }
    }

    await safeSend(message, `Terminé. Succès: ${success}, Échecs: ${fail}`)
  } catch (err) {
    await safeSend(
      message,
      "Impossible de récupérer les membres. Activez 'Server Members Intent' dans le portail du bot."
    )
  }
})

client.login(TOKEN)
