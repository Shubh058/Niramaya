
const User = require("./models/User");

const bcrypt = require("bcrypt");

router.post("/signup", async (req, res) => {
    const { name, email, password, role, specialization } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
        name,
        email,
        password: hashed,
        role,
        specialization
    });

    await user.save();

    res.json({ message: "User created" });
});