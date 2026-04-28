import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiClock, FiUser, FiTrash2 } from 'react-icons/fi';

const PostDetail = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPostAndComments = async () => {
      try {
        const [postRes, commentsRes] = await Promise.all([
          axios.get(`/api/posts/${id}`),
          axios.get(`/api/comments/${id}`)
        ]);
        setPost(postRes.data);
        setComments(commentsRes.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchPostAndComments();
  }, [id]);

  const submitCommentHandler = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const { data } = await axios.post(`/api/comments/${id}`, { content: newComment }, config);
      setComments([data, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const deleteCommentHandler = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        await axios.delete(`/api/comments/${commentId}`, config);
        setComments(comments.filter(c => c._id !== commentId));
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!post) {
    return <div className="text-center mt-20 text-2xl dark:text-white">Post not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto mt-8">
      {/* Post Content */}
      <motion.article 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass dark:glass-dark p-8 md:p-12 rounded-3xl shadow-xl mb-12 border border-gray-200 dark:border-gray-800"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-6 leading-tight">
          {post.title}
        </h1>
        <div className="flex items-center space-x-6 text-gray-500 dark:text-gray-400 mb-10 pb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 flex items-center justify-center text-white font-bold">
              {post.author?.name.charAt(0).toUpperCase()}
            </div>
            <span className="font-medium text-gray-800 dark:text-gray-200 text-lg">{post.author?.name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiClock />
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="prose prose-lg dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
          {post.content}
        </div>
      </motion.article>

      {/* Comments Section */}
      <div className="mt-12">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Comments ({comments.length})</h3>
        
        {/* Add Comment Form */}
        {user ? (
          <form onSubmit={submitCommentHandler} className="mb-10">
            <textarea
              className="w-full px-4 py-3 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors mb-4"
              rows="3"
              placeholder="Add to the discussion..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            ></textarea>
            <button
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-md"
              type="submit"
            >
              Post Comment
            </button>
          </form>
        ) : (
          <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-xl mb-10 text-center">
            <p className="text-gray-600 dark:text-gray-400">Please <a href="/login" className="text-primary-500 hover:underline">login</a> to add a comment.</p>
          </div>
        )}

        {/* Comment List */}
        <div className="space-y-6">
          {comments.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 italic">No comments yet. Be the first to share your thoughts!</p>
          ) : (
            comments.map((comment, index) => (
              <motion.div 
                key={comment._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-300 flex items-center justify-center font-bold text-sm">
                      {comment.author?.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-white block leading-none">{comment.author?.name}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {(user?._id === comment.author?._id || user?.role === 'admin') && (
                    <button 
                      onClick={() => deleteCommentHandler(comment._id)}
                      className="text-red-400 hover:text-red-600 transition-colors p-1"
                      title="Delete Comment"
                    >
                      <FiTrash2 />
                    </button>
                  )}
                </div>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap ml-11">{comment.content}</p>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
