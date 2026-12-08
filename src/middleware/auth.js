const jwt = require('jsonwebtoken')


module.exports = (req, res, next) => {
    console.log("SECURITY")
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ status: false, message: 'Token required' });

    }

    const token = header.split(' ')[1];


    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN);
        req.user = { id: decoded.id };
        next();
    } catch (e) {
        const message = e.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
        return res.status(401).json({ status: false, message });
    }
}