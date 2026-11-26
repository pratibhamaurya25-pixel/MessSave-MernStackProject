import jwt from 'jsonwebtoken';

function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization || '';
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);

  if (!tokenMatch) {
    return res.status(401).json({ message: 'A bearer token is required.' });
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured.'));
  }

  try {
    const payload = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);

    if (!payload.id || !payload.role) {
      return res.status(401).json({ message: 'The token is invalid.' });
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'The token is invalid or expired.' });
  }
}

function requireManager(req, res, next) {
  if (req.user.role !== 'manager') {
    return res.status(403).json({ message: 'Manager access is required.' });
  }

  return next();
}

export { requireManager };
export default authMiddleware;