const express        = require('express');
const router         = express.Router();
const courseCtrl     = require('../controllers/courseController');
const auth           = require('../middleware/authMiddleware');
const adminOnly      = require('../middleware/adminMiddleware');

// ─────────────────────────────────────────────────────────────────────────────
// Middleware: blocks students from write operations
// Every request below first passes through `auth` (checks JWT token).
// Write routes (POST / PUT / DELETE) also pass through `adminOnly`.
// ─────────────────────────────────────────────────────────────────────────────

// ── READ — both admin and student ────────────────────────────────────────────
// GET /api/course        → all approved courses (student) or all courses (admin)
router.get('/',            auth, courseCtrl.getCourses);

// GET /api/course/admin  → admin dashboard course list
router.get('/admin',       auth, adminOnly, courseCtrl.getAllCoursesAdmin);
router.get('/admin-test',  auth, adminOnly, courseCtrl.getAllCoursesAdmin);

// ── STUDENT ONLY ─────────────────────────────────────────────────────────────
// PATCH /api/course/:id/topic/:topicId/toggle
// → student marks a topic as completed / pending
// → admin is intentionally BLOCKED from this route (they should not mark complete)
router.patch(
  '/:id/topic/:topicId/toggle',
  auth,
  (req, res, next) => {
    // Block admin from using the "mark complete" action
    if (req.user.role === 'admin') {
      return res.status(403).json({
        message: 'Admins cannot mark topics as completed. This action is for students only.',
      });
    }
    next();
  },
  courseCtrl.toggleTopicStatus
);

// ── ADMIN ONLY — write operations ────────────────────────────────────────────
// POST   /api/course               → create new course
router.post('/',                    auth, adminOnly, courseCtrl.createCourse);

// POST   /api/course/import-playlist → create new course from playlist (legacy)
router.post('/import-playlist',     auth, adminOnly, courseCtrl.importPlaylist);

// POST   /api/course/:id/import-playlist → import playlist INTO existing course
// NOTE: must come BEFORE router.put('/:id') to avoid :id matching 'import-playlist'
router.post('/:id/import-playlist', auth, adminOnly, courseCtrl.importPlaylistToCourse);

// PUT    /api/course/:id           → update course name / topics array (admin only)
router.put('/:id',                  auth, adminOnly, courseCtrl.updateCourse);

// DELETE /api/course/:id           → delete course (admin only)
router.delete('/:id',               auth, adminOnly, courseCtrl.deleteCourse);

module.exports = router;
