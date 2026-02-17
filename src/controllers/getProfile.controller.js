// const { success, email } = require('zod');
const pool = require('../config/db');

exports.getProfile = async (req, res) => {
  try {
    console.log('user from token',req.user);
    
    const userId = req.user.id;
    const result = await pool.query('select * from users where id=$1', [userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'user not found',
        success: false,
      });
    }
    const user = result.rows[0];
    const payload = {
      email: user.email,
      age: user.age,
      gender: user.gender,
      name: user.name,
    };
    return res.status(200).json({
      message: 'fetch details successfully',
      payload,
      success: true,
    });
  } catch (error) {
    console.log("error in fetch details: ",error);
    return res.status(500).json({
        message:"internal error while fetch details",
        success:false
    })
    
  }
};
