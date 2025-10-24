import React, { useContext } from 'react';
import { AppContext } from '../../App';
import { IAppContext } from '../../types';

const FeedbackView: React.FC = () => {
    const { feedback } = useContext(AppContext) as IAppContext;
    
    const renderStars = (rating: number) => {
        return Array(5).fill(0).map((_, i) => (
            <span key={i} className={`text-2xl ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
        ));
    };

    return (
        <div>
            <h2 className="text-3xl font-serif font-bold text-brand-dark mb-6">Phản hồi từ Khách hàng</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {feedback.length > 0 ? (
                    feedback.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(fb => (
                        <div key={fb.id} className="bg-white border border-gray-200/80 p-6 rounded-2xl shadow-lg">
                            <div className="flex justify-between items-center mb-3">
                                <div>{renderStars(fb.rating)}</div>
                                <span className="text-sm text-gray-500">{new Date(fb.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-brand-text italic">"{fb.comment || 'Không có bình luận.'}"</p>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full bg-white p-12 rounded-2xl text-center text-gray-500">
                        <p>Chưa có phản hồi nào được gửi.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackView;