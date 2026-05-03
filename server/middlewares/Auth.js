const jwt = require("jsonwebtoken");

function auth(req,res,next)
{
    const token = req.headers.authorization;
    if(!token)
        {
            return res.status(401).json({message:"no token provided"}); 
        }
    try
    {
        const decoded =jwt.verify(token,"SECRET_KEY");
        req.user = decoded;
        next();

    }catch(err)
    {
        res.status(401).json({message:"invalid token"});
    }
}