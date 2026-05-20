# InstaClone Server API

## Base URL
- `http://localhost:3000`

## Response format
- Success:
```json
{
  "success": true,
  "data": {}
}
```
- Error:
```json
{
  "success": false,
  "error": {
    "message": "Text",
    "code": "ERROR_CODE"
  }
}
```

## Auth
- `POST /api/auth/register` (public)
  - Body: `username`, `email`, `password`, `fullName?`
  - Returns: user + token
- `POST /api/auth/login` (public)
  - Body: `email`, `password`
  - Returns: user + token
- `GET /api/auth/me` (private)
  - Header: `Authorization: Bearer <token>`
  - Returns: current user
- `POST /api/auth/forgot-password` (public)
  - Body: `identifier` (email or username)
  - Returns: success message (token in dev mode)
- `POST /api/auth/reset-password` (public)
  - Body: `token`, `newPassword`
  - Returns: success message + new auth token

## Users
- `GET /api/users` (private)
  - Returns: users list (`_id`, `username`, `fullName`, `avatar`)
- `PUT /api/users/profile` (private)
  - Body (optional): `username`, `fullName`, `bio`, `email`
- `POST /api/users/avatar` (private, `form-data`)
  - Field: `image`
- `GET /api/users/:username` (public)
  - Returns: public profile

## Posts
- `POST /api/posts` (private, `form-data`)
  - Fields: `image` (required), `caption` (optional string)
- `GET /api/posts` (public)
- `GET /api/posts/:id` (public)
- `DELETE /api/posts/:id` (private, author only)
- `POST /api/posts/:id/like` (private)
- `POST /api/posts/:postId/comments` (private)
  - Body: `text`
- `GET /api/posts/:postId/comments` (public)

## Comments
- `DELETE /api/comments/:id` (private, author only)
- `POST /api/comments/:id/like` (private)

## Likes (generic)
- `POST /api/likes/toggle` (private)
  - Body: `targetId`, `targetType` (`Post` or `Comment`)

## Follows
- `POST /api/follows/:userId/toggle` (private)
- `GET /api/follows/:userId/followers` (public)
- `GET /api/follows/:userId/following` (public)
- `GET /api/follows/:userId/status` (private)

## Search
- `GET /api/search/users` (private)
  - Query: `q` (required), `limit` (optional, default `10`, max `50`)
  - Searches by `username` and `fullName`

## Validation rules (implemented)
- Register: username min 3, email required, password min 6
- Login: email/password required
- Update profile: all provided fields must be strings
- Create post: `caption` must be string if provided
- Add comment: `text` required
- Generic like: `targetId` required, `targetType` in `Post|Comment`
- Search users: `q` required

## Common status codes
- `200` OK
- `201` Created
- `400` Validation/invalid id
- `401` Unauthorized
- `404` Not found
- `500` Internal error


## Notifications
- `GET /api/notifications` (private)
  - Returns: user notifications (sorted by date, limit 50)
- `GET /api/notifications/unread-count` (private)
  - Returns: count of unread notifications
- `PUT /api/notifications/:id/read` (private)
  - Mark specific notification as read
- `PUT /api/notifications/read-all` (private)
  - Mark all notifications as read

## Messages
- `POST /api/messages` (private)
  - Body: `receiverId`, `text`
  - Returns: created message
- `GET /api/messages` (private)
  - Returns: all conversations with last message and unread count
- `GET /api/messages/:userId` (private)
  - Returns: conversation with specific user (all messages)
- `GET /api/messages/unread-count` (private)
  - Returns: count of unread messages
- `PUT /api/messages/:id/read` (private)
  - Mark message as read

## Posts (Additional)
- `PUT /api/posts/:id` (private, author only)
  - Body: `caption`
  - Update post caption
- `GET /api/users/:username/posts` (public)
  - Returns: all posts by specific user

## Feed Pagination
- `GET /api/posts?limit=20&cursor=<postId>`
  - Query params: `limit` (default 20), `cursor` (for pagination)
  - Returns: `{ posts, hasMore, nextCursor }`
