exports.isAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
};

exports.isStudent = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== 'student') {
        return res.status(403).send('Access Denied!');
    }

    next();
};

exports.isTechnician = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== 'technician') {
        return res.status(403).send('Access Denied!');
    }

    next();
};

exports.isAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).send('Access Denied!');
    }

    next();
};

exports.isGuest = (req, res, next) => {
    if (req.session.user) {
        const role = req.session.user.role;

        if (role === 'admin') {
            return res.redirect('/admin/dashboard');
        }

        if (role === 'technician') {
            return res.redirect('/technician/dashboard');
        }

        return res.redirect('/student/dashboard');
    }

    next();
};
