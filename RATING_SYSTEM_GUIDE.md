# Rating & Review System - Complete Guide

## Overview

The FindTutor platform now includes a comprehensive rating and review system that allows families to rate and review tutors they've worked with. This helps other families make informed decisions when hiring tutors.

---

## Features

### ⭐ Star Ratings (1-5 stars)
- Overall rating (required)
- Detailed ratings (optional):
  - Communication
  - Punctuality
  - Subject Knowledge
  - Professionalism
  - Teaching Effectiveness

### 💬 Written Reviews
- Minimum 10 characters, maximum 1000 characters
- Families share their experience working with the tutor
- Guidelines provided to ensure constructive feedback

### 🎯 Review Eligibility
- Only families can write reviews
- Can only review tutors they've worked with (accepted applications)
- One review per family-tutor pair
- System automatically checks eligibility

### 📊 Rating Statistics
- Average rating displayed on tutor profiles
- Total number of reviews
- Detailed rating breakdowns
- Automatically updated when reviews are added/edited/deleted

### 💡 Additional Features
- Tutors can respond to reviews
- Users can mark reviews as "helpful"
- Reviews can be flagged for moderation
- Pagination for large numbers of reviews
- Edit and delete own reviews (families only)

---

## How It Works

### For Families

#### 1. View Tutor Ratings
- Browse tutor profiles to see their ratings
- Click "View Reviews" to see all reviews
- See average rating and total review count
- View detailed rating breakdowns

#### 2. Write a Review
**Requirements:**
- Must have worked with the tutor (accepted application)
- Can only write one review per tutor
- Must provide rating (1-5 stars) and comment (10+ characters)

**Steps:**
1. Go to tutor's profile or applications page
2. Click "Write Review" button
3. Select overall rating (required)
4. Optionally add detailed ratings
5. Write your review (minimum 10 characters)
6. Submit

**Where to Write Reviews:**
- From tutor profile: `/tutors/:tutorId/review`
- From accepted applications: Click "Write Review" button
- From "My Reviews" page

#### 3. Manage Reviews
- View all your reviews in "My Reviews" page
- Edit your reviews anytime
- Delete reviews if needed
- See tutor responses

### For Tutors

#### 1. View Your Reviews
- See all reviews about you
- View rating statistics
- Monitor your average rating

#### 2. Respond to Reviews
- Add responses to reviews about you
- Thank families for positive feedback
- Address concerns professionally
- Responses appear below the review

#### 3. Monitor Your Rating
- Average rating displayed on your profile
- Automatically updated when new reviews are added
- Helps attract more families

---

## API Endpoints

### Get Reviews for a Tutor
```
GET /api/reviews/tutor/:tutorId?page=1&limit=10&sort=-createdAt
```

**Response:**
```json
{
  "reviews": [...],
  "stats": {
    "averageRating": 4.5,
    "totalReviews": 10,
    "detailedAverages": {
      "communication": 4.7,
      "punctuality": 4.3,
      "knowledge": 4.8,
      "professionalism": 4.6,
      "effectiveness": 4.4
    }
  },
  "totalPages": 1,
  "currentPage": 1,
  "total": 10
}
```

### Get My Reviews (Family)
```
GET /api/reviews/my-reviews
```

### Check if Can Review
```
GET /api/reviews/can-review/:tutorId
```

**Response:**
```json
{
  "canReview": true,
  "application": {...}
}
```

### Create Review (Family Only)
```
POST /api/reviews
```

**Body:**
```json
{
  "tutorId": "507f1f77bcf86cd799439011",
  "jobId": "507f191e810c19729de860ea",
  "rating": 5,
  "comment": "Excellent tutor! Very knowledgeable and patient.",
  "detailedRatings": {
    "communication": 5,
    "punctuality": 5,
    "knowledge": 5,
    "professionalism": 5,
    "effectiveness": 5
  }
}
```

### Update Review (Family Only)
```
PUT /api/reviews/:id
```

### Delete Review (Family Only)
```
DELETE /api/reviews/:id
```

### Add Response (Tutor Only)
```
POST /api/reviews/:id/response
```

**Body:**
```json
{
  "text": "Thank you for the kind words! It was a pleasure working with your family."
}
```

### Mark as Helpful
```
POST /api/reviews/:id/helpful
```

### Flag Review
```
POST /api/reviews/:id/flag
```

**Body:**
```json
{
  "reason": "This review contains inappropriate content."
}
```

---

## Database Schema

### Review Model
```javascript
{
  tutor: ObjectId (ref: User),
  family: ObjectId (ref: User),
  job: ObjectId (ref: Job),
  application: ObjectId (ref: Application),
  rating: Number (1-5, required),
  comment: String (10-1000 chars, required),
  detailedRatings: {
    communication: Number (1-5),
    punctuality: Number (1-5),
    knowledge: Number (1-5),
    professionalism: Number (1-5),
    effectiveness: Number (1-5)
  },
  response: {
    text: String,
    createdAt: Date
  },
  helpfulVotes: Number,
  votedBy: [ObjectId],
  isVisible: Boolean,
  isFlagged: Boolean,
  flagReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

### User Model Updates
```javascript
tutorProfile: {
  // ... existing fields
  averageRating: Number (default: 0),
  totalReviews: Number (default: 0)
}
```

---

## Frontend Routes

### Public Routes
- `/tutors/:tutorId` - Tutor profile with rating display
- `/tutors/:tutorId/reviews` - View all reviews for a tutor

### Protected Routes (Family Only)
- `/tutors/:tutorId/review` - Write a review for a tutor

---

## Components

### StarRating Component
**Location:** `client/src/components/StarRating.jsx`

**Props:**
- `rating` (number): Current rating value (0-5)
- `onRatingChange` (function): Callback when rating changes
- `readonly` (boolean): If true, stars are not clickable
- `size` (string): 'sm', 'md', 'lg', 'xl'

**Usage:**
```jsx
// Interactive rating
<StarRating 
  rating={rating} 
  onRatingChange={(newRating) => setRating(newRating)} 
  size="lg" 
/>

// Display only
<StarRating 
  rating={4.5} 
  readonly 
  size="md" 
/>
```

---

## User Flow Examples

### Example 1: Family Writes Review

1. **Family hires tutor**
   - Posts job
   - Reviews applications
   - Accepts tutor's application

2. **After working together**
   - Family goes to "My Jobs" → "View Applications"
   - Sees "Write Review" button for accepted tutor
   - Clicks button

3. **Write review page**
   - System checks eligibility (already worked together)
   - Family selects star rating (1-5)
   - Optionally adds detailed ratings
   - Writes comment (minimum 10 characters)
   - Submits review

4. **Review published**
   - Appears on tutor's profile
   - Tutor's average rating updated
   - Other families can see the review

### Example 2: Tutor Responds to Review

1. **Tutor receives review**
   - Notification (if implemented)
   - Sees review on their profile

2. **Tutor responds**
   - Goes to their reviews
   - Clicks "Respond" button
   - Writes response (minimum 10 characters)
   - Submits

3. **Response published**
   - Appears below the review
   - Families can see tutor's response

### Example 3: Browsing Tutor Profiles

1. **Family searches for tutors**
   - Browses job applications
   - Views tutor profiles

2. **Sees ratings**
   - Average rating displayed with stars
   - Number of reviews shown
   - Clicks to view all reviews

3. **Reads reviews**
   - Sees detailed ratings
   - Reads comments from other families
   - Sees tutor responses
   - Makes informed decision

---

## Validation Rules

### Rating
- Required
- Must be between 1 and 5
- Integer values only

### Comment
- Required
- Minimum 10 characters
- Maximum 1000 characters
- Trimmed of whitespace

### Detailed Ratings
- Optional
- If provided, must be between 1 and 5
- Integer values only

### Eligibility
- User must be logged in as "family"
- Must have accepted application with tutor
- Cannot review same tutor twice
- Job must belong to the family

---

## Review Guidelines

Displayed to families when writing reviews:

- ✅ Be honest and constructive in your feedback
- ✅ Focus on your personal experience
- ✅ Avoid offensive language or personal attacks
- ✅ Include specific examples when possible
- ✅ Reviews help other families make informed decisions

---

## Moderation Features

### Flagging Reviews
- Any user can flag inappropriate reviews
- Must provide reason (minimum 10 characters)
- Flagged reviews marked for admin review
- Reviews remain visible until admin action

### Admin Actions (Future)
- Hide inappropriate reviews
- Delete spam reviews
- Ban users who abuse system
- Review flagged content

---

## Testing

### Test Scenarios

#### 1. Write Review - Happy Path
```
1. Login as family
2. Accept a tutor's application
3. Go to /tutors/:tutorId/review
4. Select 5 stars
5. Write comment: "Excellent tutor!"
6. Submit
Expected: Review created successfully
```

#### 2. Write Review - Already Reviewed
```
1. Login as family who already reviewed tutor
2. Try to write another review
Expected: Error "You have already reviewed this tutor"
```

#### 3. Write Review - Not Eligible
```
1. Login as family
2. Try to review tutor without accepted application
Expected: Error "You can only review tutors you have worked with"
```

#### 4. View Reviews
```
1. Go to /tutors/:tutorId/reviews
2. See list of reviews
3. See average rating
4. See detailed statistics
Expected: All reviews displayed correctly
```

#### 5. Tutor Response
```
1. Login as tutor
2. Go to your reviews
3. Click "Respond" on a review
4. Write response
5. Submit
Expected: Response appears below review
```

---

## Performance Considerations

### Indexes
```javascript
// Review collection indexes
{ tutor: 1, createdAt: -1 }  // For fetching tutor reviews
{ family: 1, tutor: 1 }       // Unique constraint, check existing review
{ job: 1 }                    // For job-related queries
```

### Caching (Future Enhancement)
- Cache average ratings in User model (already implemented)
- Cache review counts
- Invalidate cache on review create/update/delete

### Pagination
- Default: 10 reviews per page
- Configurable via query parameter
- Reduces load for tutors with many reviews

---

## Future Enhancements

### Planned Features
1. **Photo uploads** - Allow families to upload photos with reviews
2. **Verified reviews** - Badge for verified work relationships
3. **Review reminders** - Email families to review after job completion
4. **Review analytics** - Dashboard for tutors to track ratings over time
5. **Review sorting** - Sort by rating, date, helpfulness
6. **Review filtering** - Filter by rating, date range
7. **Admin moderation panel** - Review flagged content
8. **Review notifications** - Notify tutors of new reviews
9. **Review incentives** - Rewards for writing reviews
10. **Review templates** - Quick review options for busy families

### Possible Improvements
- Allow families to update reviews after tutor response
- Add "verified purchase" badge for confirmed work
- Show review trends over time
- Add review summary (AI-generated)
- Multi-language support for reviews
- Review quality scoring
- Prevent review bombing

---

## Troubleshooting

### "Cannot write review"
**Cause:** No accepted application with tutor

**Solution:** 
- Verify application status is "accepted"
- Check job belongs to logged-in family
- Ensure tutor ID is correct

### "Already reviewed this tutor"
**Cause:** Family already wrote a review for this tutor

**Solution:**
- Edit existing review instead
- Or delete and write new review

### Rating not updating
**Cause:** Database hooks not firing

**Solution:**
- Check Review model post-save hooks
- Verify User model has averageRating field
- Check MongoDB connection

### Reviews not showing
**Cause:** isVisible flag set to false

**Solution:**
- Check review.isVisible = true
- Verify query filters
- Check user permissions

---

## Security Considerations

### Authorization
- Only families can write reviews
- Only tutors can respond to their reviews
- Users can only edit/delete their own reviews
- Admins can moderate all reviews

### Validation
- All inputs sanitized
- Rating bounds checked (1-5)
- Comment length validated
- Duplicate review prevention

### Rate Limiting (Recommended)
- Limit review submissions per user per day
- Prevent review spam
- Throttle API requests

---

## Summary

The rating and review system is now fully implemented with:

✅ Star ratings (1-5) with detailed breakdowns
✅ Written reviews with guidelines
✅ Eligibility checking (must have worked together)
✅ One review per family-tutor pair
✅ Tutor responses to reviews
✅ Helpful votes and flagging
✅ Automatic rating calculations
✅ Beautiful UI with dark theme
✅ Full CRUD operations
✅ Pagination and sorting
✅ Mobile responsive design

**Files Created:**
- `server/models/Review.js` - Review database model
- `server/routes/reviews.js` - Review API endpoints
- `client/src/components/StarRating.jsx` - Star rating component
- `client/src/pages/WriteReview.jsx` - Write review page
- `client/src/pages/TutorReviews.jsx` - View reviews page
- `client/src/pages/TutorProfile.jsx` - Updated with ratings
- `client/src/App.jsx` - Updated with new routes

**Files Modified:**
- `server/models/User.js` - Added rating fields
- `server/index.js` - Registered review routes
- `client/src/pages/ViewApplications.jsx` - Added review button

---

**Ready to use!** Families can now rate and review tutors, helping build trust and transparency in the FindTutor platform.
