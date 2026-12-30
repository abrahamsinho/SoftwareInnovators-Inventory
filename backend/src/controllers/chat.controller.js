const { pool, query } = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');
const { logActivity } = require('../utils/activity');

function validateMessage(value) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 4000) {
    return 'El mensaje debe tener entre 1 y 4000 caracteres';
  }
  return null;
}

exports.getMine = asyncHandler(async (req, res) => {
  const { rows } = await query(
    'SELECT id,status,created_at,updated_at FROM support_conversations WHERE user_id=$1',
    [req.user.id]
  );
  const conversation = rows[0] || null;
  if (!conversation) {
    return res.json({ success: true, data: { conversation: null, messages: [] } });
  }

  await query(
    'UPDATE support_messages SET read_at=NOW() WHERE conversation_id=$1 AND sender_id<>$2 AND read_at IS NULL',
    [conversation.id, req.user.id]
  );
  const messages = await query(
    `SELECT m.id,m.sender_id,m.body,m.read_at,m.created_at,u.name AS sender_name,u.role AS sender_role
     FROM support_messages m JOIN users u ON u.id=m.sender_id
     WHERE m.conversation_id=$1 ORDER BY m.created_at ASC`,
    [conversation.id]
  );
  res.json({ success: true, data: { conversation, messages: messages.rows } });
});

exports.sendMine = asyncHandler(async (req, res) => {
  const validationError = validateMessage(req.body.message);
  if (validationError) return res.status(400).json({ success: false, message: validationError });

  const client = await pool.connect();
  let conversation;
  let message;
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `INSERT INTO support_conversations(user_id,status,last_message_at)
       VALUES($1,'open',NOW())
       ON CONFLICT(user_id) DO UPDATE SET status='open',updated_at=NOW()
       RETURNING id,status,created_at,updated_at`,
      [req.user.id]
    );
    conversation = result.rows[0];
    const inserted = await client.query(
      `INSERT INTO support_messages(conversation_id,sender_id,body)
       VALUES($1,$2,$3) RETURNING id,sender_id,body,read_at,created_at`,
      [conversation.id, req.user.id, req.body.message.trim()]
    );
    message = inserted.rows[0];
    await client.query(
      'UPDATE support_conversations SET last_message_at=NOW(),updated_at=NOW() WHERE id=$1',
      [conversation.id]
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  await logActivity(req, 'chat.message_sent', 'support_conversation', conversation.id);
  res.status(201).json({ success: true, data: { conversation, message } });
});

exports.listConversations = asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query, 50, 100);
  const count = await query('SELECT COUNT(*)::int total FROM support_conversations');
  const { rows } = await query(
    `SELECT c.id,c.user_id,c.status,c.last_message_at,c.created_at,c.updated_at,
       u.name AS user_name,u.email AS user_email,
       latest.body AS last_message,latest.sender_id AS last_sender_id,
       (SELECT COUNT(*)::int FROM support_messages unread
        WHERE unread.conversation_id=c.id AND unread.sender_id<>$1 AND unread.read_at IS NULL) AS unread_count
     FROM support_conversations c
     JOIN users u ON u.id=c.user_id
     LEFT JOIN LATERAL (
       SELECT body,sender_id FROM support_messages
       WHERE conversation_id=c.id ORDER BY created_at DESC LIMIT 1
     ) latest ON TRUE
     ORDER BY c.last_message_at DESC NULLS LAST,c.updated_at DESC
     LIMIT $2 OFFSET $3`,
    [req.user.id, limit, offset]
  );
  res.json({
    success: true,
    data: { conversations: rows },
    pagination: { total: count.rows[0].total, page, limit, pages: Math.ceil(count.rows[0].total / limit) }
  });
});

exports.getConversation = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT c.id,c.user_id,c.status,c.last_message_at,c.created_at,c.updated_at,
       u.name AS user_name,u.email AS user_email
     FROM support_conversations c JOIN users u ON u.id=c.user_id
     WHERE c.id=$1`,
    [req.params.conversationId]
  );
  if (!rows[0]) return res.status(404).json({ success: false, message: 'Conversación no encontrada' });

  await query(
    'UPDATE support_messages SET read_at=NOW() WHERE conversation_id=$1 AND sender_id<>$2 AND read_at IS NULL',
    [req.params.conversationId, req.user.id]
  );
  const messages = await query(
    `SELECT m.id,m.sender_id,m.body,m.read_at,m.created_at,u.name AS sender_name,u.role AS sender_role
     FROM support_messages m JOIN users u ON u.id=m.sender_id
     WHERE m.conversation_id=$1 ORDER BY m.created_at ASC`,
    [req.params.conversationId]
  );
  res.json({ success: true, data: { conversation: rows[0], messages: messages.rows } });
});

exports.sendAdmin = asyncHandler(async (req, res) => {
  const validationError = validateMessage(req.body.message);
  if (validationError) return res.status(400).json({ success: false, message: validationError });

  const client = await pool.connect();
  let message;
  try {
    await client.query('BEGIN');
    const exists = await client.query(
      'SELECT id FROM support_conversations WHERE id=$1 FOR UPDATE',
      [req.params.conversationId]
    );
    if (!exists.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Conversación no encontrada' });
    }
    const inserted = await client.query(
      `INSERT INTO support_messages(conversation_id,sender_id,body)
       VALUES($1,$2,$3) RETURNING id,sender_id,body,read_at,created_at`,
      [req.params.conversationId, req.user.id, req.body.message.trim()]
    );
    message = inserted.rows[0];
    await client.query(
      `UPDATE support_conversations SET status='open',last_message_at=NOW(),updated_at=NOW() WHERE id=$1`,
      [req.params.conversationId]
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  await logActivity(req, 'chat.admin_reply', 'support_conversation', req.params.conversationId);
  res.status(201).json({ success: true, data: { message } });
});

exports.updateConversation = asyncHandler(async (req, res) => {
  if (!['open', 'closed'].includes(req.body.status)) {
    return res.status(400).json({ success: false, message: 'El estado debe ser open o closed' });
  }
  const { rows } = await query(
    `UPDATE support_conversations SET status=$1,updated_at=NOW()
     WHERE id=$2 RETURNING id,user_id,status,last_message_at,created_at,updated_at`,
    [req.body.status, req.params.conversationId]
  );
  if (!rows[0]) return res.status(404).json({ success: false, message: 'Conversación no encontrada' });
  await logActivity(req, 'chat.status_updated', 'support_conversation', rows[0].id, { status: rows[0].status });
  res.json({ success: true, data: { conversation: rows[0] } });
});
