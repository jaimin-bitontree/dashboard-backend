const { success } = require('zod');
const pool = require('../config/db');

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, age, gender } = req.body;
    const result = await pool.query(
      'select name,email,gender,age from users where id=$1',
      [userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'User not found',
        success: false,
      });
    }
    await pool.query(
      'update users set name=$1, age=$2 ,gender=$3 where id=$4',
      [name, age, gender, userId]
    );
    return res.status(200).json({
      message: 'Profile updated Successfully',
      success: true,
    });
  } catch (error) {
    console.log('update profile error:', error);
    res.status(500).json({
      message: 'Internal server error while updating profile',
      success: false,
    });
  }
};
