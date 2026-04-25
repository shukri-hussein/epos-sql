const pad = (value) => String(value).padStart(2, '0');

const generateOrderNumber = () => {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
  ].join('');
  const timePart = [pad(now.getHours()), pad(now.getMinutes()), pad(now.getSeconds())].join('');
  const randomPart = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');

  return `ORD-${datePart}-${timePart}-${randomPart}`;
};

export default generateOrderNumber;
