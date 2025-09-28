# Product Requirements Document (PRD)
## Japanese Learning App - Flashcard System

---

### **📋 Document Information**
- **Version**: 1.0
- **Date**: September 2025
- **Project**: Japanese Learning Flashcard Application
- **Tech Stack**: Next.js, PostgreSQL, Drizzle ORM, Google Auth

---

## **🎯 1. Product Overview**

### **Vision Statement**
Create an intelligent flashcard application that helps users effectively learn Japanese vocabulary and kanji through spaced repetition, enabling consistent progress tracking and personalized learning experiences.

### **Mission**
To provide an intuitive, data-driven platform that makes Japanese language learning accessible, engaging, and measurably effective through modern web technologies.

### **Target Users**
- **Primary**: Japanese language learners (beginner to intermediate)
- **Secondary**: Language teachers and educators
- **Tertiary**: Self-study enthusiasts and JLPT exam candidates

---

## **🚀 2. Product Goals & Success Metrics**

### **Primary Goals**
1. **Learning Effectiveness**: Enable users to memorize vocabulary/kanji with 80%+ retention rate
2. **User Engagement**: Achieve 70%+ daily active users among registered users
3. **Progress Tracking**: Provide clear, motivating progress visualization
4. **Data Management**: Support bulk import/export for efficient content management

### **Key Performance Indicators (KPIs)**
- **User Retention**: 60% weekly retention, 30% monthly retention
- **Learning Progress**: Average 20+ cards learned per week per active user
- **Session Quality**: Average session accuracy >70%
- **Feature Usage**: 80% of users utilize both vocabulary and kanji modes

---

## **📊 3. Database Architecture**

### **Core Entities**

#### **User Management**
```sql
user: Authentication and profile data
session: Login session management  
account: OAuth provider accounts
verification: Email verification tokens
```

#### **Learning Content**
```sql
vocabulary: Japanese words (kanji, hiragana, meaning)
kanji: Individual kanji characters (character, reading, meaning)
```

#### **Progress Tracking**
```sql
vocabulary_progress: SRS data for vocabulary items
kanji_progress: SRS data for kanji items
study_sessions: Learning session history and statistics
```

### **Key Relationships**
- One user → Many vocabulary items (personal collections)
- One user → Many kanji items (personal collections)
- One vocabulary/kanji item → One progress record per user
- One user → Many study sessions (learning history)

---

## **🎨 4. Feature Requirements**

### **4.1 Authentication System**
**Priority**: P0 (Critical)

#### **Requirements**
- Google OAuth integration
- Session management with token-based auth
- User profile management (name, email, image)
- Account linking and verification

#### **User Stories**
- As a user, I want to sign in with Google so I can access my personalized learning data
- As a user, I want my learning progress to be saved across devices
- As a user, I want to manage my account settings and profile

#### **Acceptance Criteria**
- ✅ Users can authenticate via Google OAuth
- ✅ Session persists across browser sessions
- ✅ User data is isolated and secure
- ✅ Account verification workflow functions

---

### **4.2 Vocabulary Flashcard System**
**Priority**: P0 (Critical)

#### **Requirements**
- Create, read, update, delete vocabulary entries
- Flashcard interface with front/back reveal
- Manual input with kanji, hiragana, meaning fields
- CSV bulk import functionality
- Personal vocabulary collections per user

#### **User Stories**
- As a learner, I want to add new vocabulary manually so I can study custom words
- As a learner, I want to import vocabulary from CSV files for bulk additions
- As a learner, I want to study vocabulary flashcards with kanji+hiragana on front, meaning on back
- As a learner, I want to edit or delete vocabulary entries I've created

#### **Flashcard Display Logic**
- **Front**: Kanji + Hiragana (e.g., "駐車 (ちゅうしゃ)")
- **Back**: Meaning (e.g., "parkir")

#### **Acceptance Criteria**
- ✅ Users can manually add vocabulary with all required fields
- ✅ CSV import supports tab/comma-separated format
- ✅ Flashcard interface shows correct front/back content
- ✅ Users can edit/delete their vocabulary entries
- ✅ Data validation prevents invalid entries

#### **CSV Format Support**
```
駐車	ちゅうしゃ	parkir
電車	でんしゃ	kereta listrik
学校	がっこう	sekolah
```

---

### **4.3 Kanji Flashcard System**
**Priority**: P0 (Critical)

#### **Requirements**
- Create, read, update, delete kanji entries
- Kanji-focused flashcard interface
- Manual input with character, reading, meaning fields
- CSV bulk import functionality
- Personal kanji collections per user

#### **User Stories**
- As a learner, I want to add individual kanji characters so I can study them separately
- As a learner, I want to import kanji from CSV files for efficient setup
- As a learner, I want to study kanji flashcards with character on front, reading+meaning on back
- As a learner, I want to manage my personal kanji collection

#### **Flashcard Display Logic**
- **Front**: Kanji Character (e.g., "駐")
- **Back**: Reading + Meaning (e.g., "ちゅう - parkir, tinggal")

#### **Acceptance Criteria**
- ✅ Users can manually add kanji with all required fields
- ✅ CSV import supports kanji-specific format
- ✅ Flashcard interface shows correct front/back content
- ✅ Users can edit/delete their kanji entries
- ✅ Multiple readings are properly formatted

#### **CSV Format Support**
```
人	ひと、じん	orang, manusia
日	ひ、にち	hari, matahari
本	ほん、もと	buku, asal
```

---

### **4.4 Spaced Repetition System (SRS)**
**Priority**: P0 (Critical)

#### **Requirements**
- Implement SM-2 algorithm for optimal review scheduling
- Track correct/incorrect answer counts
- Calculate dynamic ease factors and intervals
- Determine next review dates automatically
- Mark items as "learned" based on performance

#### **User Stories**
- As a learner, I want items I struggle with to appear more frequently
- As a learner, I want items I know well to appear less frequently
- As a learner, I want the system to optimize my review schedule automatically
- As a learner, I want to see which items are due for review

#### **Algorithm Specifications**
- **New items**: Start with 1-day interval
- **Correct answers**: Increase interval based on ease factor
- **Incorrect answers**: Reset interval to 1 day, decrease ease factor
- **Ease factor range**: 130-300 (1.3x to 3.0x multiplier)
- **Learning threshold**: 3+ correct answers with <2 incorrect

#### **Acceptance Criteria**
- ✅ Review intervals adjust based on answer accuracy
- ✅ Difficult items appear more frequently
- ✅ Easy items have longer intervals
- ✅ Progress data persists across sessions
- ✅ "Learned" status updates automatically

---

### **4.5 Progress Tracking & Analytics**
**Priority**: P1 (High)

#### **Requirements**
- Individual item progress (correctness, intervals, ease factors)
- Study session tracking (duration, accuracy, card count)
- Overall statistics dashboard
- Learning streaks and milestones
- Performance trends over time

#### **User Stories**
- As a learner, I want to see my overall progress to stay motivated
- As a learner, I want to track my study sessions and time invested
- As a learner, I want to see which items I'm struggling with
- As a learner, I want to celebrate learning milestones

#### **Analytics Dashboard**
- **Vocabulary Stats**: Total, learned, in-progress counts
- **Kanji Stats**: Total, learned, in-progress counts
- **Session Stats**: Recent sessions, accuracy rates, study time
- **Due Items**: Current review queue size
- **Streak Counter**: Consecutive study days

#### **Acceptance Criteria**
- ✅ Real-time progress statistics display
- ✅ Session history with performance metrics
- ✅ Visual progress indicators (charts/graphs)
- ✅ Milestone celebrations and badges
- ✅ Weekly/monthly progress summaries

---

### **4.6 Study Session Management**
**Priority**: P1 (High)

#### **Requirements**
- Timed study sessions with configurable duration
- Session type selection (vocabulary, kanji, mixed)
- Real-time performance feedback
- Session summary and results
- Auto-save progress during sessions

#### **User Stories**
- As a learner, I want to start focused study sessions with specific goals
- As a learner, I want to see my performance during the session
- As a learner, I want session results to help me understand my progress
- As a learner, I want sessions to be saved even if interrupted

#### **Session Flow**
1. **Setup**: Choose type (vocab/kanji), set duration/card count
2. **Study**: Present flashcards, collect responses
3. **Progress**: Update SRS data based on answers
4. **Summary**: Show session statistics and next steps

#### **Acceptance Criteria**
- ✅ Users can configure session parameters
- ✅ Sessions track time and card progress
- ✅ Immediate feedback on correct/incorrect answers
- ✅ Session data persists in database
- ✅ Summary shows actionable insights

---

### **4.7 Data Import/Export**
**Priority**: P2 (Medium)

#### **Requirements**
- CSV import for vocabulary and kanji
- Data validation and error handling
- Import progress feedback
- Export personal collections to CSV
- Bulk operations support

#### **User Stories**
- As a learner, I want to import large vocabulary lists from external sources
- As a teacher, I want to export collections to share with students
- As a learner, I want to backup my personal collections
- As a user, I want clear feedback when imports succeed or fail

#### **Import Specifications**
- **Supported formats**: CSV (comma/tab separated)
- **Required fields**: All core fields must be present
- **Validation**: Check for duplicates, invalid characters, missing data
- **Error handling**: Report specific line errors, partial success

#### **Acceptance Criteria**
- ✅ CSV files import successfully with proper validation
- ✅ Import errors are clearly reported to users
- ✅ Users can export their collections
- ✅ Bulk operations handle large datasets efficiently
- ✅ Data integrity maintained during import/export

---

## **🔧 5. Technical Requirements**

### **5.1 Frontend (Next.js)**
- **Framework**: Next.js 14+ with App Router
- **Styling**: Tailwind CSS for responsive design
- **Components**: React functional components with hooks
- **State Management**: React state + server state (SWR/TanStack Query)
- **Forms**: React Hook Form with validation

### **5.2 Backend (Next.js API Routes)**
- **API Routes**: RESTful endpoints for CRUD operations
- **Authentication**: Session-based auth with secure cookies
- **Validation**: Server-side input validation and sanitization
- **Error Handling**: Consistent error responses and logging

### **5.3 Database (PostgreSQL + Drizzle)**
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Version-controlled schema changes
- **Indexing**: Optimized queries for large datasets
- **Backup**: Regular automated backups

### **5.4 Performance Requirements**
- **Page Load**: <3 seconds initial load
- **API Response**: <500ms average response time
- **Database Queries**: <100ms for standard operations
- **Concurrent Users**: Support 100+ simultaneous users

### **5.5 Security Requirements**
- **Authentication**: OAuth 2.0 with Google
- **Authorization**: Row-level security for user data
- **Input Validation**: XSS and SQL injection protection
- **HTTPS**: All communications encrypted
- **Data Privacy**: GDPR-compliant data handling

---

## **🎨 6. User Experience Requirements**

### **6.1 User Interface**
- **Design**: Clean, minimalist Japanese-inspired design
- **Responsive**: Mobile-first approach, works on all devices
- **Accessibility**: WCAG 2.1 AA compliance
- **Internationalization**: Support for English and Indonesian
- **Dark Mode**: Optional dark theme support

### **6.2 User Flow**
1. **Onboarding**: Google sign-in → Welcome tutorial → First session
2. **Daily Use**: Dashboard → Choose study type → Study session → Results
3. **Content Management**: Add/import → Review collection → Edit/delete
4. **Progress Review**: Dashboard → Analytics → Adjust study plan

### **6.3 Key Screens**
- **Dashboard**: Progress overview, due items, quick actions
- **Study Session**: Flashcard interface, progress indicators
- **Collection Management**: Add/edit vocabulary and kanji
- **Import/Export**: CSV upload interface with validation
- **Analytics**: Charts and statistics dashboard
- **Settings**: Account management, preferences

---

## **🚧 7. Development Phases**

### **Phase 1: Core MVP (4-6 weeks)**
- ✅ User authentication (Google OAuth)
- ✅ Basic vocabulary CRUD operations
- ✅ Simple flashcard interface
- ✅ Basic progress tracking
- ✅ Responsive design foundation

### **Phase 2: Enhanced Features (3-4 weeks)**
- ✅ Kanji flashcard system
- ✅ Spaced repetition algorithm
- ✅ Study session management
- ✅ Progress analytics dashboard
- ✅ CSV import/export functionality

### **Phase 3: Polish & Optimization (2-3 weeks)**
- ✅ Performance optimization
- ✅ Advanced analytics and insights
- ✅ Mobile app-like experience (PWA)
- ✅ Additional customization options
- ✅ User feedback integration

### **Phase 4: Advanced Features (Future)**
- Audio pronunciation support
- Stroke order animation for kanji
- Community features (shared decks)
- JLPT level organization
- Advanced statistics and insights

---

## **📊 8. Success Criteria**

### **Launch Metrics (Month 1)**
- 50+ registered users
- 70%+ completion rate for first study session
- <5% error rate in core functionality
- Average session length >5 minutes

### **Growth Metrics (Month 3)**
- 200+ registered users
- 40%+ weekly active users
- 500+ vocabulary entries created by users
- 80%+ user satisfaction score

### **Retention Metrics (Month 6)**
- 30%+ monthly active users
- Average 3+ sessions per week per active user
- 70%+ of users have "learned" >10 items
- <10% churn rate among active users

---

## **🔒 9. Risk Management**

### **Technical Risks**
- **Database Performance**: Risk of slow queries with large datasets
  - *Mitigation*: Implement proper indexing and query optimization
- **Authentication Security**: Risk of session hijacking or OAuth vulnerabilities
  - *Mitigation*: Use secure session management and regular security audits

### **Product Risks**
- **User Adoption**: Risk of low user engagement
  - *Mitigation*: Focus on UX and gamification elements
- **Content Quality**: Risk of poor quality imported data
  - *Mitigation*: Implement robust validation and user feedback systems

### **Business Risks**
- **Competition**: Risk from established language learning apps
  - *Mitigation*: Focus on specialized flashcard experience and Japanese-specific features
- **Scalability**: Risk of infrastructure costs with growth
  - *Mitigation*: Use efficient hosting and optimize database operations

---

## **📋 10. Acceptance Criteria Summary**

### **Must Have (P0)**
- [x] User authentication via Google OAuth
- [x] Vocabulary flashcard creation and study
- [x] Kanji flashcard creation and study  
- [x] Spaced repetition system implementation
- [x] Progress tracking and persistence
- [x] CSV import/export functionality
- [x] Responsive web interface

### **Should Have (P1)**
- [x] Analytics dashboard with progress visualization
- [x] Study session management and timing
- [x] Advanced SRS algorithm with ease factors
- [x] Mobile-optimized experience
- [x] Error handling and validation

### **Could Have (P2)**
- [ ] Dark mode theme
- [ ] Offline PWA capabilities
- [ ] Advanced filtering and search
- [ ] Export to different formats
- [ ] Community features

---

## **🎯 11. Definition of Done**

A feature is considered complete when:
- [x] All acceptance criteria are met
- [x] Code is reviewed and approved
- [x] Unit tests cover core functionality
- [x] Integration tests pass
- [x] Documentation is updated
- [x] Feature works on mobile and desktop
- [x] Performance benchmarks are met
- [x] Security review completed
- [x] User testing feedback incorporated

---

*This PRD serves as the single source of truth for the Japanese Learning App development. All stakeholders should refer to this document for feature specifications, technical requirements, and project goals.*