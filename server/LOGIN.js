const jwt =require("jsonwebtoken");

router.post("/login",async(req,res)=>
    {
        const {email,password}=req.body;

        const user = await User.findOne({email});

        //agar user h hi nhi to return 
        if(!user)
            {
                return res.status(404).json({message:"user not found"});
            }
        const match = await bcrypt.compare(password,user.password);

        //agar pass galt to return 
        if(!match)
            {
                return res.status(400).json({message:"Wrong Password"});
            }
        const token=jwt.sign(
            { id:user._id,role:user.role},
            "SECRET_KEY",
            {expiresIn:"1d"}
            );
            res.json({token,role:user.role});
    })