import { Client } from '@notionhq/client';

const notion = new Client({ auth: process.env.NOTION_API_KEY });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const passcode = req.headers['x-app-passcode'];
  if (process.env.APP_PASSCODE && passcode !== process.env.APP_PASSCODE) {
    return res.status(401).json({ error: 'Invalid passcode' });
  }

  const { type, data } = req.body;

  try {
    let databaseId;
    let properties;

    if (type === 'habits') {
      databaseId = process.env.NOTION_HABITS_DB_ID;
      properties = {
        Date: { title: [{ text: { content: data.date } }] },
        'Sleep 7h+': { checkbox: Boolean(data.sleep) },
        Study: { checkbox: Boolean(data.study) },
        Gym: { checkbox: Boolean(data.gym) }
      };
    } else if (type === 'budget') {
      databaseId = process.env.NOTION_BUDGET_DB_ID;
      properties = {
        Item: { title: [{ text: { content: data.item } }] },
        Amount: { number: parseFloat(data.amount) },
        Category: { select: { name: data.category } },
        Date: { date: { start: data.date } }
      };
    } else if (type === 'gym') {
      databaseId = process.env.NOTION_GYM_DB_ID;
      properties = {
        Exercise: { title: [{ text: { content: data.exercise } }] },
        Split: { select: { name: data.split } },
        'Weight (kg)': { number: parseFloat(data.weight) },
        Sets: { number: parseInt(data.sets, 10) },
        Reps: { number: parseInt(data.reps, 10) },
        Date: { date: { start: data.date } }
      };
    } else {
      return res.status(400).json({ error: 'Unknown tracker type' });
    }

    await notion.pages.create({
      parent: { database_id: databaseId },
      properties
    });

    return res.status(200).json({ message: 'Logged to Notion successfully.' });
  } catch (error) {
    console.error('Notion API Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to write to Notion' });
  }
}
