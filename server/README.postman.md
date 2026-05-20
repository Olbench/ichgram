# Postman Runbook (based on `InstaClone Server API.postman_collection.json`)

## 0) Environment variables
Use the same variables as in collection:
- `baseUrl = http://localhost:3000`
- `token = ""`
- `postId = ""`
- `commentId = ""`
- `targetUserId = ""`
- `email = user@mail.com`
- `password = 123456`

## 1) Main flow (same order as collection)
1. `Auth - Register`  
`POST {{baseUrl}}/api/auth/register` → expected `201`.

2. `Auth - Login`  
`POST {{baseUrl}}/api/auth/login` → expected `200`, save `token` from response.

3. `Auth - Me`  
`GET {{baseUrl}}/api/auth/me` with header `Authorization: Bearer {{token}}` → expected `200`.

4. `Users - Update Profile (empty bio)`  
`PUT {{baseUrl}}/api/users/profile` with token → expected `200`.

5. `Posts - Create`  
`POST {{baseUrl}}/api/posts` with token, `form-data`:
- `image` (file)
- `caption` (text)  
Expected `201`, save created post id to `postId`.

6. `Posts - Get All`  
`GET {{baseUrl}}/api/posts` → expected `200`.

7. `Posts - Get By Id`  
`GET {{baseUrl}}/api/posts/{{postId}}` → expected `200`.  
Note: query `?postId=...` is not needed.

8. `Posts - Toggle Like`  
`POST {{baseUrl}}/api/posts/{{postId}}/like` with token → expected `200`.

9. `Comments - Add To Post`  
`POST {{baseUrl}}/api/posts/{{postId}}/comments` with token and JSON body:
```json
{ "text": "Thank you!" }
```
Expected `201`, save comment id to `commentId`.

10. `Comments - Get Post Comments`  
`GET {{baseUrl}}/api/posts/{{postId}}/comments` → expected `200`.

11. `Comments - Toggle Like`  
`POST {{baseUrl}}/api/comments/{{commentId}}/like` with token → expected `200`.

12. `Comments - Delete`  
`DELETE {{baseUrl}}/api/comments/{{commentId}}` with token → expected `200`.

13. `Posts - Delete`  
`DELETE {{baseUrl}}/api/posts/{{postId}}` with token → expected `200`.

14. `Users - Get All Users`  
`GET {{baseUrl}}/api/users` with token → expected `200`.

15. `Search - Users`  
`GET {{baseUrl}}/api/search/users?q=mar&limit=10` with token → expected `200`.

## 2) Follow block (collection-aligned + fixed URLs)
Collection has incomplete/incorrect follow requests, use these working routes:

1. `Follow - Toggle follow`  
`POST {{baseUrl}}/api/follows/{{targetUserId}}/toggle` with token → expected `200`.

2. `Follow - Get Followers (public)`  
`GET {{baseUrl}}/api/follows/{{targetUserId}}/followers` → expected `200`.

3. `Follow - Get Following (public)`  
`GET {{baseUrl}}/api/follows/{{targetUserId}}/following` → expected `200`.

4. `Follow - Get Status`  
`GET {{baseUrl}}/api/follows/{{targetUserId}}/status` with token → expected `200`.

## 3) Response format reminder
API now returns unified format:
- success: `{ "success": true, "data": ... }`
- error: `{ "success": false, "error": { "message": "...", "code": "..." } }`

Read IDs from `data` section (for example `data._id`).
