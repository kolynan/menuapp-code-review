// components/Rating.jsx
import { Star } from "lucide-react";
import { useState } from "react";

export default function Rating({ 
  value = 0, 
  onChange, 
  readonly = false,
  size = "md" // "sm" | "md" | "lg"
}) {
  const [hovered, setHovered] = useState(0);
  
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6"
  };
  
  const starSize = sizeClasses[size] || sizeClasses.md;
  
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= (hovered || value);
        
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer'} transition-colors`}
            onMouseEnter={() => !readonly && setHovered(star)}
            onMouseLeave={() => !readonly && setHovered(0)}
            onClick={() => !readonly && onChange?.(star)}
          >
            <Star 
              className={`${starSize} ${
                filled 
                  ? 'fill-yellow-400 text-yellow-400' 
                  : 'fill-none text-gray-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}