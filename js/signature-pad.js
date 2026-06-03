// مكتبة بسيطة للتوقيع
class SignaturePad {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        
        this.init();
    }
    
    init() {
        // إعداد السياق
        this.ctx.strokeStyle = '#2c3e50';
        this.ctx.lineWidth = 2;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        // إضافة event listeners
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));
        
        // للشاشات التي تعمل باللمس
        this.canvas.addEventListener('touchstart', this.startDrawingTouch.bind(this));
        this.canvas.addEventListener('touchmove', this.drawTouch.bind(this));
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));
    }
    
    startDrawing(e) {
        this.isDrawing = true;
        [this.lastX, this.lastY] = [e.offsetX, e.offsetY];
    }
    
    startDrawingTouch(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        this.isDrawing = true;
        [this.lastX, this.lastY] = [touch.clientX - rect.left, touch.clientY - rect.top];
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(e.offsetX, e.offsetY);
        this.ctx.stroke();
        
        [this.lastX, this.lastY] = [e.offsetX, e.offsetY];
    }
    
    drawTouch(e) {
        e.preventDefault();
        if (!this.isDrawing) return;
        
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        
        [this.lastX, this.lastY] = [x, y];
    }
    
    stopDrawing() {
        this.isDrawing = false;
        this.updateSignatureData();
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        document.getElementById('signatureData').value = '';
        document.getElementById('signaturePreview').innerHTML = '<span>لم يتم التوقيع بعد</span>';
    }
    
    updateSignatureData() {
        const dataURL = this.canvas.toDataURL();
        document.getElementById('signatureData').value = dataURL;
        document.getElementById('signaturePreview').innerHTML = '<span style="color: green;">✓ تم التوقيع</span>';
    }
    
    isEmpty() {
        const blank = document.createElement('canvas');
        blank.width = this.canvas.width;
        blank.height = this.canvas.height;
        return this.canvas.toDataURL() === blank.toDataURL();
    }
}

// تهيئة لوحة التوقيع عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('signaturePad');
    if (canvas) {
        const signaturePad = new SignaturePad(canvas);
        
        // زر المسح
        document.getElementById('clearSignature').addEventListener('click', function() {
            signaturePad.clear();
        });
        
        // التحقق من التوقيع قبل الإرسال
        document.getElementById('membershipForm').addEventListener('submit', function(e) {
            const signatureData = document.getElementById('signatureData').value;
            
            if (!signatureData) {
                e.preventDefault();
                alert('يرجى التوقيع في المربع المخصص قبل الإرسال');
                return false;
            }
        });
    }
});