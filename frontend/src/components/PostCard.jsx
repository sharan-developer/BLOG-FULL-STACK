import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiClock, FiUser } from 'react-icons/fi';

const PostCard = ({ post }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass dark:glass-dark rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-800 transition-all duration-300"
    >
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 hover:text-primary-500 transition-colors">
          <Link to={`/post/${post._id}`}>{post.title}</Link>
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
          {post.content}
        </p>
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center space-x-2">
            <FiUser className="text-primary-500" />
            <span className="font-medium text-gray-700 dark:text-gray-300">{post.author?.name || 'Unknown'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiClock />
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;
